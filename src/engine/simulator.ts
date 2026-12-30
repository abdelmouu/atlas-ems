import { getPreset } from '../data/presets';
import { computeBaselineLookahead, solveEmsStep } from './emsSolver';
import { getActiveFaultModifiers, getFaultTransitionAlarms } from './faultManager';
import { computePerformanceRatioPct, computePvStep } from './pvModel';
import {
  computeMonthlyOvershootPenaltyMad,
  computeStoredEnergyValuationMad,
  getExportRateMadPerKwh,
  getImportRateMadPerKwh,
  getTariffPeriod,
} from './tariffModel';
import {
  AlarmEntry,
  DT_HOURS,
  formatStepTime,
  ScenarioSummary,
  SimulationInput,
  SimulationResult,
  SiteConfig,
  STEPS_PER_DAY,
  StepTelemetry,
  ThreeScenarioComparison,
} from './types';

function nowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

/**
 * Executes the complete 96-step (24-hour, 15-minute) deterministic simulation synchronously.
 * Designed to execute well under 5 ms per full 24h solve.
 */
export function runSimulation(
  input: SimulationInput,
  baselineCo2EmissionsKg?: number
): SimulationResult {
  const tStart = nowMs();
  const { site, presetId, strategy, season, exportMode, faults } = input;
  const preset = getPreset(presetId);

  // Strictly fault-blind lookahead (maintains bit-identical causality before any fault startStep)
  const baselineLookahead = computeBaselineLookahead(site, preset, season);

  const steps: StepTelemetry[] = new Array(STEPS_PER_DAY);
  const alarms: AlarmEntry[] = [];

  let socPct = site.bessCapacityKwh > 0 ? site.initialSocPct : 0;
  let cumulativeEfc = 0;
  let cumPvAvailableKwh = 0;
  let cumIrradianceKwhPerM2 = 0;
  let cumGridExportKwh = 0;

  let totalLoadDemandKwh = 0;
  let totalLoadServedKwh = 0;
  let totalLoadShedKwh = 0;
  let totalPvUsedKwh = 0;
  let totalPvCurtailedKwh = 0;
  let totalGridImportKwh = 0;
  let peakGridImportKw = 0;
  let dailyEnergyCostMad = 0;
  let maxBalanceResidualKw = 0;

  let hcImportCostMad = 0;
  let hplImportCostMad = 0;
  let hptImportCostMad = 0;
  let exportCreditMad = 0;

  let wasPcsLoadShedding = false;
  let wasSocFloorShedding = false;
  let wasNoBessShedding = false;
  let wasOvershooting = false;

  for (let t = 0; t < STEPS_PER_DAY; t++) {
    const timeLabel = formatStepTime(t);
    const tariffPeriod = getTariffPeriod(t, season);
    const importRate = getImportRateMadPerKwh(tariffPeriod);
    const exportRate = getExportRateMadPerKwh(tariffPeriod, exportMode);

    const faultMods = getActiveFaultModifiers(faults, t);
    const transitionAlarms = getFaultTransitionAlarms(faults, t);
    for (const alarm of transitionAlarms) {
      alarms.push(alarm);
    }

    const rawIrradiance = preset.irradianceWm2[t];
    const ambientTempC = preset.ambientTempC[t];
    const loadDemandKw = preset.loadKw[t];

    const pvStep = computePvStep({
      site,
      irradianceWm2: rawIrradiance,
      ambientTempC,
      irradianceMultiplier: faultMods.irradianceMultiplier,
      stringFaultMultiplier: faultMods.stringFaultMultiplier,
      inverterDeratingMultiplier: faultMods.inverterDeratingMultiplier,
    });

    const cumPvAvailableInclCurrent = cumPvAvailableKwh + pvStep.pvAvailableKw * DT_HOURS;

    const dispatch = solveEmsStep({
      stepIndex: t,
      site,
      strategy,
      tariffPeriod,
      exportMode,
      isIslanded: faultMods.isIslanded,
      loadDemandKw,
      pvAvailableKw: pvStep.pvAvailableKw,
      socStartPct: socPct,
      cumPvAvailableKwhInclCurrent: cumPvAvailableInclCurrent,
      cumGridExportKwhBeforeCurrent: cumGridExportKwh,
      baselineLookahead,
    });

    // Update cumulative counters
    socPct = dispatch.socEndPct;
    cumulativeEfc += dispatch.efcDelta;
    cumPvAvailableKwh = cumPvAvailableInclCurrent;
    cumIrradianceKwhPerM2 += (pvStep.effectiveIrradianceWm2 / 1000) * DT_HOURS;
    cumGridExportKwh += dispatch.gridExportKw * DT_HOURS;

    const importKwh = dispatch.gridImportKw * DT_HOURS;
    const exportKwh = dispatch.gridExportKw * DT_HOURS;
    const importCostMad = importKwh * importRate;
    const exportRevenueMad = exportKwh * exportRate;
    const stepNetCostMad = importCostMad - exportRevenueMad;

    if (tariffPeriod === 'HC') hcImportCostMad += importCostMad;
    else if (tariffPeriod === 'HPL') hplImportCostMad += importCostMad;
    else hptImportCostMad += importCostMad;
    exportCreditMad += exportRevenueMad;

    totalLoadDemandKwh += loadDemandKw * DT_HOURS;
    totalLoadServedKwh += dispatch.loadServedKw * DT_HOURS;
    totalLoadShedKwh += dispatch.loadShedKw * DT_HOURS;
    totalPvUsedKwh += dispatch.pvUsedKw * DT_HOURS;
    totalPvCurtailedKwh += dispatch.pvCurtailedKw * DT_HOURS;
    totalGridImportKwh += importKwh;
    peakGridImportKw = Math.max(peakGridImportKw, dispatch.gridImportKw);
    dailyEnergyCostMad += stepNetCostMad;
    maxBalanceResidualKw = Math.max(maxBalanceResidualKw, Math.abs(dispatch.balanceResidualKw));

    const isOvershoot =
      !faultMods.isIslanded && dispatch.gridImportKw > site.subscribedPowerKw + 1e-4;

    // Emit accurate causal load-shedding CRITICAL alarms during islanding
    if (dispatch.loadShedKw > 0.1) {
      if (dispatch.isPvAntiIslandingTrip || site.bessCapacityKwh <= 0 || site.bessMaxPowerKw <= 0) {
        if (!wasNoBessShedding) {
          wasNoBessShedding = true;
          alarms.push({
            id: `alm-shed-nobess-${t}`,
            stepIndex: t,
            timeLabel,
            severity: 'CRITICAL',
            source: 'CB-02 / CB-04',
            code: 'ALM-LOAD-SHED',
            messageEn: `Anti-islanding trip (no grid-forming BESS): PV disconnected and shedding ${dispatch.loadShedKw.toFixed(1)} kW plant load.`,
            messageFr: `Déclenchement anti-îlotage (sans BESS formateur de réseau) : PV déconnecté et délestage de ${dispatch.loadShedKw.toFixed(1)} kW de charge usine.`,
          });
        }
      } else if (dispatch.socEndPct <= site.socMinPct + 1e-3) {
        if (!wasSocFloorShedding) {
          wasSocFloorShedding = true;
          alarms.push({
            id: `alm-shed-soc-${t}`,
            stepIndex: t,
            timeLabel,
            severity: 'CRITICAL',
            source: 'CB-04 / BESS',
            code: 'ALM-LOAD-SHED-SOC',
            messageEn: `BESS reached ${site.socMinPct}% SoC floor during islanding: shedding ${dispatch.loadShedKw.toFixed(1)} kW non-critical load.`,
            messageFr: `Plancher SoC BESS ${site.socMinPct}% atteint en îlotage : délestage de ${dispatch.loadShedKw.toFixed(1)} kW de charge non prioritaire.`,
          });
        }
      } else {
        if (!wasPcsLoadShedding) {
          wasPcsLoadShedding = true;
          alarms.push({
            id: `alm-shed-pcs-${t}`,
            stepIndex: t,
            timeLabel,
            severity: 'CRITICAL',
            source: 'CB-04 / PCS-01',
            code: 'ALM-LOAD-SHED-PCS',
            messageEn: `Islanded demand exceeded PCS discharge rating (${site.bessMaxPowerKw} kW): shedding ${dispatch.loadShedKw.toFixed(1)} kW (SoC ${dispatch.socEndPct.toFixed(1)}%).`,
            messageFr: `Demande îlotée supérieure à la puissance PCS (${site.bessMaxPowerKw} kW) : délestage de ${dispatch.loadShedKw.toFixed(1)} kW (SoC ${dispatch.socEndPct.toFixed(1)}%).`,
          });
        }
      }
    } else {
      wasPcsLoadShedding = false;
      wasSocFloorShedding = false;
      wasNoBessShedding = false;
    }

    // Emit WARNING alarm on subscribed power overshoot onset
    if (isOvershoot && !wasOvershooting) {
      wasOvershooting = true;
      alarms.push({
        id: `alm-overshoot-${t}`,
        stepIndex: t,
        timeLabel,
        severity: 'WARNING',
        source: 'METER-MT',
        code: 'ALM-PS-OVER',
        messageEn: `Grid import (${dispatch.gridImportKw.toFixed(1)} kW) exceeded ONEE subscribed limit (${site.subscribedPowerKw} kW eq.).`,
        messageFr: `Soutirage réseau (${dispatch.gridImportKw.toFixed(1)} kW) supérieur à la puissance souscrite ONEE (${site.subscribedPowerKw} kW éq.).`,
      });
    } else if (!isOvershoot) {
      wasOvershooting = false;
    }

    const cumulativePrPct = computePerformanceRatioPct(
      cumPvAvailableKwh,
      site.pvDcCapacityKwp,
      cumIrradianceKwhPerM2
    );

    steps[t] = {
      stepIndex: t,
      timeLabel,
      dtHours: DT_HOURS,
      tariffPeriod,
      importRateMadPerKwh: importRate,
      exportRateMadPerKwh: exportRate,
      irradianceWm2: rawIrradiance,
      effectiveIrradianceWm2: pvStep.effectiveIrradianceWm2,
      ambientTempC,
      cellTempC: pvStep.cellTempC,
      loadDemandKw,
      loadServedKw: dispatch.loadServedKw,
      loadShedKw: dispatch.loadShedKw,
      pvDcKw: pvStep.pvDcKw,
      pvAvailableKw: pvStep.pvAvailableKw,
      pvUsedKw: dispatch.pvUsedKw,
      pvCurtailedKw: dispatch.pvCurtailedKw,
      bessChargeKw: dispatch.bessChargeKw,
      bessDischargeKw: dispatch.bessDischargeKw,
      bessNetKw: dispatch.bessNetKw,
      bessMode: dispatch.bessMode,
      socStartPct: t === 0 ? (site.bessCapacityKwh > 0 ? site.initialSocPct : 0) : steps[t - 1].socEndPct,
      socEndPct: dispatch.socEndPct,
      efcDelta: dispatch.efcDelta,
      cumulativeEfc,
      gridImportKw: dispatch.gridImportKw,
      gridExportKw: dispatch.gridExportKw,
      gridNetKw: dispatch.gridNetKw,
      gridMode: dispatch.gridMode,
      isIslanded: faultMods.isIslanded,
      isPvAntiIslandingTrip: dispatch.isPvAntiIslandingTrip,
      isOvershoot,
      dispatchReasonCode: dispatch.dispatchReasonCode,
      balanceResidualKw: dispatch.balanceResidualKw,
      importCostMad,
      exportRevenueMad,
      stepNetCostMad,
      cumulativePrPct,
      activeFaults: faultMods.activeFaults,
    };
  }

  const strategyLabelEn: Record<SimulationInput['strategy'], string> = {
    self_consumption: 'Self-Consumption',
    peak_shaving: 'Peak Shaving',
    tariff_arbitrage: 'Tariff Arbitrage',
  };
  const strategyLabelFr: Record<SimulationInput['strategy'], string> = {
    self_consumption: 'Autoconsommation',
    peak_shaving: 'Écrêtage de pointe',
    tariff_arbitrage: 'Arbitrage tarifaire',
  };
  const seasonLabelEn: Record<SimulationInput['season'], string> = {
    winter: 'Winter',
    summer: 'Summer',
  };
  const seasonLabelFr: Record<SimulationInput['season'], string> = {
    winter: 'Hiver',
    summer: 'Été',
  };
  const exportLabelEn: Record<SimulationInput['exportMode'], string> = {
    zero_export: 'Zero-Export',
    law_82_21: 'Law 82-21 (Daily 20% Proxy)',
  };
  const exportLabelFr: Record<SimulationInput['exportMode'], string> = {
    zero_export: 'Zéro injection',
    law_82_21: 'Loi 82-21 (Proxy 20%/j)',
  };

  // Informational system boot entry so Alarms view always shows clean SCADA commissioning record
  alarms.unshift({
    id: 'sys-init-0',
    stepIndex: 0,
    timeLabel: '00:00',
    severity: 'INFO',
    source: 'EMS-CORE',
    code: 'SYS-READY',
    messageEn: `AtlasEMS deterministic solver ready | ${strategyLabelEn[strategy]} | ${seasonLabelEn[season]} | ${exportLabelEn[exportMode]}.`,
    messageFr: `Solveur déterministe AtlasEMS prêt | ${strategyLabelFr[strategy]} | ${seasonLabelFr[season]} | ${exportLabelFr[exportMode]}.`,
  });

  const finalSocPct = site.bessCapacityKwh > 0 ? socPct : 0;
  const { deltaStoredKwh, valuationMad } = computeStoredEnergyValuationMad(
    site.bessCapacityKwh > 0 ? site.initialSocPct : 0,
    finalSocPct,
    site.bessCapacityKwh
  );

  // Positive deltaStoredKwh means extra energy remains stored at end of day -> reduces net daily cost
  const socAdjustedNetDailyCostMad = dailyEnergyCostMad - valuationMad;

  const triggeredMonthlyOvershootPenaltyMad = computeMonthlyOvershootPenaltyMad(
    peakGridImportKw,
    site.subscribedPowerKw,
    site.powerFactor
  );

  // PV Self-Consumption Rate (%): share of available PV consumed locally (excluding export & curtailment)
  const pvLocallyConsumedKwh = Math.max(0, totalPvUsedKwh - cumGridExportKwh);
  const selfConsumptionRatePct =
    cumPvAvailableKwh > 1e-6 ? Math.min(100, (pvLocallyConsumedKwh / cumPvAvailableKwh) * 100) : 0;

  // Autoproduction / Load Self-Sufficiency Rate (%): share of served load NOT supplied by grid import
  const autoproductionRatePct =
    totalLoadServedKwh > 1e-6
      ? Math.max(0, Math.min(100, ((totalLoadServedKwh - totalGridImportKwh) / totalLoadServedKwh) * 100))
      : 0;

  const co2EmissionsKg = totalGridImportKwh * site.co2FactorKgPerKwh;
  const gridOnlyRefCo2 = baselineCo2EmissionsKg ?? totalLoadServedKwh * site.co2FactorKgPerKwh;
  const co2AvoidedKg = Math.max(0, gridOnlyRefCo2 - co2EmissionsKg);

  const dailyPrPct = computePerformanceRatioPct(
    cumPvAvailableKwh,
    site.pvDcCapacityKwp,
    cumIrradianceKwhPerM2
  );

  const summary: ScenarioSummary = {
    totalLoadDemandKwh,
    totalLoadServedKwh,
    totalLoadShedKwh,
    totalPvAvailableKwh: cumPvAvailableKwh,
    totalPvUsedKwh,
    totalPvCurtailedKwh,
    totalGridImportKwh,
    totalGridExportKwh: cumGridExportKwh,
    peakGridImportKw,
    dailyEnergyCostMad,
    finalSocPct,
    storedEnergyDeltaKwh: deltaStoredKwh,
    storedEnergyValuationMad: valuationMad,
    socAdjustedNetDailyCostMad,
    triggeredMonthlyOvershootPenaltyMad,
    selfConsumptionRatePct,
    autoproductionRatePct,
    bessEfc: cumulativeEfc,
    co2EmissionsKg,
    co2AvoidedKg,
    dailyPrPct,
    maxBalanceResidualKw,
    costBreakdown: {
      hcImportCostMad,
      hplImportCostMad,
      hptImportCostMad,
      exportCreditMad,
    },
  };

  return {
    input,
    steps,
    alarms,
    summary,
    computeTimeMs: nowMs() - tStart,
  };
}

/**
 * Executes the real 3-column physics comparison:
 * 1. Grid Only (Baseline): pv = 0, bess = 0
 * 2. PV Only (No BESS): active PV + export rules, bess = 0
 * 3. AtlasEMS (PV + BESS + Active Strategy): full active simulation
 */
export function runThreeScenarioComparison(input: SimulationInput): ThreeScenarioComparison {
  const gridOnlySite: SiteConfig = {
    ...input.site,
    pvDcCapacityKwp: 0,
    pvAcInverterKw: 0,
    bessCapacityKwh: 0,
    bessMaxPowerKw: 0,
    initialSocPct: 0,
  };

  const pvOnlySite: SiteConfig = {
    ...input.site,
    bessCapacityKwh: 0,
    bessMaxPowerKw: 0,
    initialSocPct: 0,
  };

  const gridOnly = runSimulation({
    ...input,
    site: gridOnlySite,
    strategy: 'self_consumption',
  });

  const baselineCo2 = gridOnly.summary.co2EmissionsKg;

  const pvOnly = runSimulation(
    {
      ...input,
      site: pvOnlySite,
      strategy: 'self_consumption',
    },
    baselineCo2
  );

  const atlasEms = runSimulation(input, baselineCo2);

  return {
    gridOnly,
    pvOnly,
    atlasEms,
  };
}
