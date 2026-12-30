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
  DispatchReasonCode,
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
  /** Total baseline PV surplus energy at the AC bus (kWh AC). */
  expectedPvSurplusAcKwh: number;
  /** Baseline PV surplus energy stored in DC battery after charging efficiency eta (kWh DC). */
  expectedPvStoredDcKwh: number;
  /** Baseline PV surplus energy recoverable back to AC bus after full RTE eta^2 (kWh AC). */
  expectedPvRecoverableAcKwh: number;
  socTargetHcArbitragePct: number;
  baselinePvAvailableKw: number[];
  /**
   * For each step t, total AC peak-shaving energy (kWh AC) required from t..95
   * before the next PV surplus window (used for causal Peak Shaving HC pre-charge).
   */
  upcomingPeakEnergyBeforeSurplusKwh: number[];
  /**
   * Total baseline peak-shaving AC energy (kWh AC) across the full day.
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
  isPvAntiIslandingTrip: boolean;
  dispatchReasonCode: DispatchReasonCode;
  balanceResidualKw: number;
}

const EPS = 1e-9;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Computes baseline (non-fault!) lookahead metrics for Peak Shaving & Tariff Arbitrage.
 * Strictly fault-blind to uphold causality (steps 0..t-1 never see a fault at step t).
 * Maintains strict AC/DC dimensional consistency using one-way efficiency eta = sqrt(RTE).
 */
export function computeBaselineLookahead(
  site: SiteConfig,
  preset: PresetProfile,
  _season: TariffSeason
): BaselineLookahead {
  const baselinePvAvailableKw: number[] = new Array(STEPS_PER_DAY);
  let expectedPvSurplusAcKwh = 0;
  let totalDailyPeakShaveKwh = 0;

  for (let t = 0; t < STEPS_PER_DAY; t++) {
    const pv = computePvStep({
      site,
      irradianceWm2: preset.irradianceWm2[t],
      ambientTempC: preset.ambientTempC[t],
    });
    baselinePvAvailableKw[t] = pv.pvAvailableKw;
    const surplusKw = Math.max(0, pv.pvAvailableKw - preset.loadKw[t]);
    expectedPvSurplusAcKwh += surplusKw * DT_HOURS;

    const netLoadKw = Math.max(0, preset.loadKw[t] - pv.pvAvailableKw);
    if (netLoadKw > site.subscribedPowerKw) {
      totalDailyPeakShaveKwh += (netLoadKw - site.subscribedPowerKw) * DT_HOURS;
    }
  }

  const eta = getBessOneWayEfficiency(site);
  const expectedPvStoredDcKwh = expectedPvSurplusAcKwh * eta;
  const expectedPvRecoverableAcKwh = expectedPvSurplusAcKwh * (eta * eta);

  // HC TOU SoC headroom target reserves exact DC battery storage capacity for expected PV surplus
  const rawTargetHc =
    site.bessCapacityKwh > 0
      ? site.socMaxPct - (expectedPvStoredDcKwh / site.bessCapacityKwh) * 100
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
    expectedPvSurplusAcKwh,
    expectedPvStoredDcKwh,
    expectedPvRecoverableAcKwh,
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
    // Anti-islanding physics: a grid-following PV inverter cannot energize an isolated
    // AC bus without a grid-forming BESS/PCS source present.
    const hasGridFormingBess = site.bessMaxPowerKw > 0 && site.bessCapacityKwh > 0;
    if (!hasGridFormingBess) {
      return {
        loadServedKw: 0,
        loadShedKw: loadDemandKw,
        pvUsedKw: 0,
        pvCurtailedKw: pvAvailableKw,
        bessChargeKw: 0,
        bessDischargeKw: 0,
        bessNetKw: 0,
        bessMode: 'IDLE',
        socEndPct: socStartPct,
        efcDelta: 0,
        gridImportKw: 0,
        gridExportKw: 0,
        gridNetKw: 0,
        gridMode: 'ISLANDED',
        isPvAntiIslandingTrip: true,
        dispatchReasonCode: 'ISLANDED_PV_ANTI_ISLANDING_TRIP',
        balanceResidualKw: 0,
      };
    }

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
        isPvAntiIslandingTrip: false,
        dispatchReasonCode:
          pvCurtailedKw > 0.1 ? 'ISLANDED_PV_CURTAILMENT' : 'ISLANDED_PV_SURPLUS_CHARGE',
        balanceResidualKw: residual,
      };
    }

    // Islanded deficit: grid-forming BESS PCS covers as much as possible, shed remainder
    const deficit = loadDemandKw - pvAvailableKw;
    const requestedDischarge = Math.min(deficit, maxBessDischarge);
    const bess = applyBessStep(site, socStartPct, requestedDischarge, DT_HOURS);
    const pvUsedKw = pvAvailableKw;
    const pvCurtailedKw = 0;
    const loadServedKw = pvUsedKw + bess.bessDischargeKw;
    const loadShedKw = Math.max(0, loadDemandKw - loadServedKw);
    const residual = loadServedKw - (pvUsedKw + bess.bessDischargeKw - bess.bessChargeKw);

    let dispatchReasonCode: DispatchReasonCode = 'ISLANDED_BESS_BACKUP';
    if (loadShedKw > 0.1) {
      dispatchReasonCode =
        bess.socEndPct <= site.socMinPct + 1e-3
          ? 'ISLANDED_LOAD_SHED_SOC'
          : 'ISLANDED_LOAD_SHED_PCS';
    }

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
      isPvAntiIslandingTrip: false,
      dispatchReasonCode,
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
      // Pre-charge safely from HC grid only if stored AC-recoverable energy is insufficient
      // for upcoming peaks before the next solar surplus OR if full-day peak shaving needs
      // more than recoverable AC energy from expected PV surplus (eta^2 round-trip).
      const eta = getBessOneWayEfficiency(site);
      const currentAvailAcKwh = getAvailableAcDischargeEnergyKwh(site, socStartPct);
      const peakBeforeSurplus = baselineLookahead.upcomingPeakEnergyBeforeSurplusKwh[stepIndex] * 1.15;
      const deficitAfterPvSurplus = Math.max(
        0,
        baselineLookahead.totalDailyPeakShaveKwh * 1.15 -
          baselineLookahead.expectedPvRecoverableAcKwh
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
      // Charge from HC grid up to smart target SoC (accounting for solar surplus DC headroom),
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
    } else if (tariffPeriod === 'HPL') {
      // During HPL (Standard): only discharge if grid import would exceed subscribedPowerKw
      if (netDemand > site.subscribedPowerKw) {
        requestedBessNetKw = Math.min(netDemand - site.subscribedPowerKw, maxBessDischarge);
      }
    } else {
      // During HPT (Peak, 1.4157 MAD TTC/kWh): aggressively discharge BESS down to socMin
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

  let dispatchReasonCode: DispatchReasonCode = 'GRID_SUPPLY_NORMAL';
  if (netDemand <= 0) {
    if (pvCurtailedKw > 0.1) {
      dispatchReasonCode = 'PV_SURPLUS_CURTAIL';
    } else if (gridExportKw > 0.1) {
      dispatchReasonCode = 'PV_SURPLUS_EXPORT';
    } else if (bess.bessChargeKw > 0.1) {
      dispatchReasonCode = 'PV_SURPLUS_CHARGE';
    }
  } else if (strategy === 'peak_shaving') {
    if (bess.bessDischargeKw > 0.1) {
      dispatchReasonCode = 'PEAK_SHAVING_DISCHARGE';
    } else if (bess.bessChargeKw > 0.1) {
      dispatchReasonCode = 'PEAK_SHAVING_HC_PRECHARGE';
    }
  } else if (strategy === 'tariff_arbitrage') {
    if (bess.bessChargeKw > 0.1) {
      dispatchReasonCode = 'ARBITRAGE_HC_PRECHARGE';
    } else if (bess.bessDischargeKw > 0.1 && tariffPeriod === 'HPT') {
      dispatchReasonCode = 'ARBITRAGE_HPT_DISCHARGE';
    } else if (bess.bessDischargeKw > 0.1) {
      dispatchReasonCode = 'PEAK_SHAVING_DISCHARGE';
    }
  } else if (strategy === 'self_consumption') {
    if (bess.bessDischargeKw > 0.1) {
      dispatchReasonCode = 'SELF_CONSUMPTION_DISCHARGE';
    }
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
    isPvAntiIslandingTrip: false,
    dispatchReasonCode,
    balanceResidualKw,
  };
}

/**
 * Helper to expose tariff schedule lookup for strategies/tests.
 */
export function getStepTariffPeriod(stepIndex: number, season: TariffSeason): TariffPeriod {
  return getTariffPeriod(stepIndex, season);
}
