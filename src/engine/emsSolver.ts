import { LAW_82_21_DAILY_EXPORT_CAP_RATIO } from '../data/tariffs';
import {
  applyBessStep,
  getAvailableAcDischargeEnergyKwh,
  getBessOneWayEfficiency,
  getMaxBessChargeKw,
  getMaxBessDischargeKw,
} from './bessModel';
import { computePvStep } from './pvModel';
import { getTariffPeriod } from './tariffModel';
import {
  DT_HOURS,
  EmsStrategy,
  ExportMode,
  GridMode,
  PresetProfile,
  SiteConfig,
  STEPS_PER_DAY,
  TariffPeriod,
  TariffSeason,
} from './types';

export interface BaselineLookahead {
  expectedPvSurplusKwh: number;
  socTargetHcArbitragePct: number;
  baselinePvAvailableKw: number[];
  /**
   * For each step t, total AC peak-shaving energy (kWh) required from t..95
   * before the next PV surplus window (used for causal Peak Shaving HC pre-charge).
   */
  upcomingPeakEnergyBeforeSurplusKwh: number[];
  /**
   * Total baseline peak-shaving AC energy (kWh) across the full day.
   */
  totalDailyPeakShaveKwh: number;
}

export interface StepDispatchInput {
  stepIndex: number;
  site: SiteConfig;
  strategy: EmsStrategy;
  tariffPeriod: TariffPeriod;
  exportMode: ExportMode;
  isIslanded: boolean;
  loadDemandKw: number;
  pvAvailableKw: number;
  socStartPct: number;
  cumPvAvailableKwhInclCurrent: number;
  cumGridExportKwhBeforeCurrent: number;
  baselineLookahead: BaselineLookahead;
}

export interface StepDispatchOutput {
  loadServedKw: number;
  loadShedKw: number;
  pvUsedKw: number;
  pvCurtailedKw: number;
  bessChargeKw: number;
  bessDischargeKw: number;
  bessNetKw: number;
  bessMode: 'CHARGE' | 'DISCHARGE' | 'IDLE';
  socEndPct: number;
  efcDelta: number;
  gridImportKw: number;
  gridExportKw: number;
  gridNetKw: number;
  gridMode: GridMode;
  balanceResidualKw: number;
}

const EPS = 1e-9;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Computes baseline (non-fault!) lookahead metrics for Peak Shaving & Tariff Arbitrage.
 * Strictly fault-blind to uphold causality (steps 0..t-1 never see a fault at step t).
 */
export function computeBaselineLookahead(
  site: SiteConfig,
  preset: PresetProfile,
  _season: TariffSeason
): BaselineLookahead {
  const baselinePvAvailableKw: number[] = new Array(STEPS_PER_DAY);
  let expectedPvSurplusKwh = 0;
  let totalDailyPeakShaveKwh = 0;

  for (let t = 0; t < STEPS_PER_DAY; t++) {
    const pv = computePvStep({
      site,
      irradianceWm2: preset.irradianceWm2[t],
      ambientTempC: preset.ambientTempC[t],
    });
    baselinePvAvailableKw[t] = pv.pvAvailableKw;
    const surplusKw = Math.max(0, pv.pvAvailableKw - preset.loadKw[t]);
    expectedPvSurplusKwh += surplusKw * DT_HOURS;

    const netLoadKw = Math.max(0, preset.loadKw[t] - pv.pvAvailableKw);
    if (netLoadKw > site.subscribedPowerKw) {
      totalDailyPeakShaveKwh += (netLoadKw - site.subscribedPowerKw) * DT_HOURS;
    }
  }

  // Per spec: socTargetHc = clamp(socMax - (E_pv_surplus_expected / bessCapacityKwh) * 100, 45%, 88%)
  const rawTargetHc =
    site.bessCapacityKwh > 0
      ? site.socMaxPct - (expectedPvSurplusKwh / site.bessCapacityKwh) * 100
      : site.socMinPct;
  const socTargetHcArbitragePct = clamp(
    rawTargetHc,
    Math.max(site.socMinPct, 45),
    Math.min(site.socMaxPct, 88)
  );

  // Compute upcoming peak energy before the next significant PV surplus window
  const upcomingPeakEnergyBeforeSurplusKwh: number[] = new Array(STEPS_PER_DAY).fill(0);
  for (let t = 0; t < STEPS_PER_DAY; t++) {
    let peakKwh = 0;
    for (let k = t; k < STEPS_PER_DAY; k++) {
      const surplus = baselinePvAvailableKw[k] - preset.loadKw[k];
      if (surplus > 10) {
        break;
      }
      const netLoad = preset.loadKw[k] - baselinePvAvailableKw[k];
      if (netLoad > site.subscribedPowerKw) {
        peakKwh += (netLoad - site.subscribedPowerKw) * DT_HOURS;
      }
    }
    upcomingPeakEnergyBeforeSurplusKwh[t] = peakKwh;
  }

  return {
    expectedPvSurplusKwh,
    socTargetHcArbitragePct,
    baselinePvAvailableKw,
    upcomingPeakEnergyBeforeSurplusKwh,
    totalDailyPeakShaveKwh,
  };
}

/**
 * Computes maximum allowable grid export power (kW >= 0) at the current step.
 * - zero_export: strictly 0
 * - law_82_21: no artificial 20% instantaneous inverter cap; enforces cumulative 20% energy cap
 *   causally against cumulative PV available energy up to and including the current step.
 */
function getMaxGridExportKwNow(
  exportMode: ExportMode,
  cumPvAvailableKwhInclCurrent: number,
  cumGridExportKwhBeforeCurrent: number
): number {
  if (exportMode === 'zero_export') {
    return 0;
  }
  const maxAllowedCumExportKwh = LAW_82_21_DAILY_EXPORT_CAP_RATIO * cumPvAvailableKwhInclCurrent;
  const remainingExportKwh = Math.max(0, maxAllowedCumExportKwh - cumGridExportKwhBeforeCurrent);
  return remainingExportKwh / DT_HOURS;
}

/**
 * Solves a single 15-min dispatch step with strict power conservation (|residual| < 1e-6 kW).
 */
export function solveEmsStep(input: StepDispatchInput): StepDispatchOutput {
  const {
    stepIndex,
    site,
    strategy,
    tariffPeriod,
    exportMode,
    isIslanded,
    loadDemandKw,
    pvAvailableKw,
    socStartPct,
    cumPvAvailableKwhInclCurrent,
    cumGridExportKwhBeforeCurrent,
    baselineLookahead,
  } = input;

  const maxBessCharge = getMaxBessChargeKw(site, socStartPct, DT_HOURS);
  const maxBessDischarge = getMaxBessDischargeKw(site, socStartPct, DT_HOURS);

  // -------------------------------------------------------------------------
  // ISLANDED MODE (Grid Outage: CB-01 OPEN -> pGridImport = 0, pGridExport = 0)
  // -------------------------------------------------------------------------
  if (isIslanded) {
    if (pvAvailableKw >= loadDemandKw) {
      const surplus = pvAvailableKw - loadDemandKw;
      const requestedCharge = Math.min(surplus, maxBessCharge);
      const bess = applyBessStep(site, socStartPct, -requestedCharge, DT_HOURS);
      const pvUsedKw = loadDemandKw + bess.bessChargeKw;
      const pvCurtailedKw = Math.max(0, pvAvailableKw - pvUsedKw);
      const loadServedKw = loadDemandKw;
      const loadShedKw = 0;
      const residual = loadServedKw - (pvUsedKw + bess.bessDischargeKw - bess.bessChargeKw);

      return {
        loadServedKw,
        loadShedKw,
        pvUsedKw,
        pvCurtailedKw,
        bessChargeKw: bess.bessChargeKw,
        bessDischargeKw: bess.bessDischargeKw,
        bessNetKw: bess.bessNetKw,
        bessMode: bess.bessMode,
        socEndPct: bess.socEndPct,
        efcDelta: bess.efcDelta,
        gridImportKw: 0,
        gridExportKw: 0,
        gridNetKw: 0,
        gridMode: 'ISLANDED',
        balanceResidualKw: residual,
      };
    }

    // Islanded deficit: BESS covers as much as possible, shed remainder if SoC hits floor
    const deficit = loadDemandKw - pvAvailableKw;
    const requestedDischarge = Math.min(deficit, maxBessDischarge);
    const bess = applyBessStep(site, socStartPct, requestedDischarge, DT_HOURS);
    const pvUsedKw = pvAvailableKw;
    const pvCurtailedKw = 0;
    const loadServedKw = pvUsedKw + bess.bessDischargeKw;
    const loadShedKw = Math.max(0, loadDemandKw - loadServedKw);
    const residual = loadServedKw - (pvUsedKw + bess.bessDischargeKw - bess.bessChargeKw);

    return {
      loadServedKw,
      loadShedKw,
      pvUsedKw,
      pvCurtailedKw,
      bessChargeKw: bess.bessChargeKw,
      bessDischargeKw: bess.bessDischargeKw,
      bessNetKw: bess.bessNetKw,
      bessMode: bess.bessMode,
      socEndPct: bess.socEndPct,
      efcDelta: bess.efcDelta,
      gridImportKw: 0,
      gridExportKw: 0,
      gridNetKw: 0,
      gridMode: 'ISLANDED',
      balanceResidualKw: residual,
    };
  }

  // -------------------------------------------------------------------------
  // GRID-CONNECTED MODE (CB-01 CLOSED -> loadShedKw === 0)
  // -------------------------------------------------------------------------
  const loadServedKw = loadDemandKw;
  const loadShedKw = 0;
  const netDemand = loadDemandKw - pvAvailableKw; // >0 deficit, <0 PV surplus
  const maxExportKw = getMaxGridExportKwNow(
    exportMode,
    cumPvAvailableKwhInclCurrent,
    cumGridExportKwhBeforeCurrent
  );

  // Determine requested BESS power (net >0 discharge, <0 charge)
  let requestedBessNetKw = 0;

  if (netDemand <= 0) {
    // PV Surplus exists across ALL 3 strategies: charge BESS first up to socMax
    const surplus = -netDemand;
    requestedBessNetKw = -Math.min(surplus, maxBessCharge);
  } else if (strategy === 'self_consumption') {
    // Discharge BESS to cover deficit down to socMin
    requestedBessNetKw = Math.min(netDemand, maxBessDischarge);
  } else if (strategy === 'peak_shaving') {
    if (netDemand > site.subscribedPowerKw) {
      // Shave grid import strictly to subscribedPowerKw
      const excessAboveSub = netDemand - site.subscribedPowerKw;
      requestedBessNetKw = Math.min(excessAboveSub, maxBessDischarge);
    } else if (tariffPeriod === 'HC' && site.bessCapacityKwh > 0) {
      // Pre-charge safely from HC grid only if stored energy is insufficient for upcoming peaks
      // before the next solar surplus OR if full-day peak shaving needs more than expected PV surplus
      const eta = getBessOneWayEfficiency(site);
      const currentAvailAcKwh = getAvailableAcDischargeEnergyKwh(site, socStartPct);
      const peakBeforeSurplus = baselineLookahead.upcomingPeakEnergyBeforeSurplusKwh[stepIndex] * 1.15;
      const deficitAfterPvSurplus = Math.max(
        0,
        baselineLookahead.totalDailyPeakShaveKwh * 1.15 - baselineLookahead.expectedPvSurplusKwh * eta
      );
      const neededAcKwh = Math.max(peakBeforeSurplus, deficitAfterPvSurplus);

      if (currentAvailAcKwh < neededAcKwh - 0.1) {
        const deficitBatteryDcKwh = (neededAcKwh - currentAvailAcKwh) / eta;
        const chargePowerNeededKw = deficitBatteryDcKwh / (eta * DT_HOURS);
        const gridHeadroomKw = Math.max(0, site.subscribedPowerKw - netDemand);
        const safeChargeKw = Math.min(chargePowerNeededKw, gridHeadroomKw, maxBessCharge);
        if (safeChargeKw > EPS) {
          requestedBessNetKw = -safeChargeKw;
        }
      }
    }
  } else if (strategy === 'tariff_arbitrage') {
    if (tariffPeriod === 'HC') {
      // Charge from HC grid up to smart target SoC (accounting for solar surplus lookahead),
      // while strictly respecting subscribedPowerKw.
      if (netDemand > site.subscribedPowerKw) {
        requestedBessNetKw = Math.min(netDemand - site.subscribedPowerKw, maxBessDischarge);
      } else if (socStartPct < baselineLookahead.socTargetHcArbitragePct - 0.01 && site.bessCapacityKwh > 0) {
        const eta = getBessOneWayEfficiency(site);
        const socGapPct = baselineLookahead.socTargetHcArbitragePct - socStartPct;
        const chargeToTargetKw = ((socGapPct / 100) * site.bessCapacityKwh) / (eta * DT_HOURS);
        const gridHeadroomKw = Math.max(0, site.subscribedPowerKw - netDemand);
        const safeChargeKw = Math.min(chargeToTargetKw, gridHeadroomKw, maxBessCharge);
        if (safeChargeKw > EPS) {
          requestedBessNetKw = -safeChargeKw;
        }
      }
    } else if (tariffPeriod === 'HP') {
      // During HP: only discharge if grid import would exceed subscribedPowerKw
      if (netDemand > site.subscribedPowerKw) {
        requestedBessNetKw = Math.min(netDemand - site.subscribedPowerKw, maxBessDischarge);
      }
    } else {
      // During HPT (Peak, 1.3645 MAD/kWh): aggressively discharge BESS down to socMin
      requestedBessNetKw = Math.min(netDemand, maxBessDischarge);
    }
  }

  // Apply BESS physics with strict bounds capping
  const bess = applyBessStep(site, socStartPct, requestedBessNetKw, DT_HOURS);

  // Resolve grid import/export and PV curtailment cleanly to guarantee exact power balance
  // Power balance: loadServedKw = pvUsedKw + bessDischargeKw - bessChargeKw + gridImportKw - gridExportKw
  // Let busBalance = loadServedKw + bessChargeKw - bessDischargeKw - pvAvailableKw
  // If busBalance > 0 -> must import busBalance from grid (pvUsed = pvAvailable, export = 0, curtailed = 0)
  // If busBalance <= 0 -> surplus = -busBalance -> export up to maxExportKw, curtail remainder
  const busBalance = loadServedKw + bess.bessChargeKw - bess.bessDischargeKw - pvAvailableKw;

  let gridImportKw = 0;
  let gridExportKw = 0;
  let pvCurtailedKw = 0;
  let pvUsedKw = pvAvailableKw;

  if (busBalance > EPS) {
    gridImportKw = busBalance;
    gridExportKw = 0;
    pvCurtailedKw = 0;
    pvUsedKw = pvAvailableKw;
  } else {
    const remainingSurplus = Math.max(0, -busBalance);
    gridExportKw = Math.min(remainingSurplus, maxExportKw);
    pvCurtailedKw = Math.max(0, remainingSurplus - gridExportKw);
    pvUsedKw = Math.max(0, pvAvailableKw - pvCurtailedKw);
    gridImportKw = 0;
  }

  // Strict mutual exclusivity guard
  if (gridImportKw <= EPS) gridImportKw = 0;
  if (gridExportKw <= EPS) gridExportKw = 0;

  const gridNetKw = gridImportKw - gridExportKw;
  let gridMode: GridMode = 'IDLE';
  if (gridImportKw >= 0.05) {
    gridMode = 'IMPORT';
  } else if (gridExportKw >= 0.05) {
    gridMode = 'EXPORT';
  }

  const balanceResidualKw =
    loadServedKw -
    (pvUsedKw + bess.bessDischargeKw - bess.bessChargeKw + gridImportKw - gridExportKw);

  return {
    loadServedKw,
    loadShedKw,
    pvUsedKw,
    pvCurtailedKw,
    bessChargeKw: bess.bessChargeKw,
    bessDischargeKw: bess.bessDischargeKw,
    bessNetKw: bess.bessNetKw,
    bessMode: bess.bessMode,
    socEndPct: bess.socEndPct,
    efcDelta: bess.efcDelta,
    gridImportKw,
    gridExportKw,
    gridNetKw,
    gridMode,
    balanceResidualKw,
  };
}

/**
 * Helper to expose tariff schedule lookup for strategies/tests.
 */
export function getStepTariffPeriod(stepIndex: number, season: TariffSeason): TariffPeriod {
  return getTariffPeriod(stepIndex, season);
}
