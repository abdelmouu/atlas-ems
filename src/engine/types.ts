export type PresetId = 'agadir_agro' | 'cold_storage' | 'cloudy_day';

export type EmsStrategy = 'self_consumption' | 'peak_shaving' | 'tariff_arbitrage';

export type TariffSeason = 'winter' | 'summer';

export type TariffPeriod = 'HC' | 'HPL' | 'HPT';

export type ExportMode = 'zero_export' | 'law_82_21';

export type FaultType =
  | 'cloud_transient'
  | 'pv_string_fault'
  | 'inverter_derating'
  | 'grid_outage';

export type AlarmSeverity = 'CRITICAL' | 'WARNING' | 'INFO';

export type BessMode = 'CHARGE' | 'DISCHARGE' | 'IDLE';

export type GridMode = 'IMPORT' | 'EXPORT' | 'ISLANDED' | 'IDLE';

export type DispatchReasonCode =
  | 'ISLANDED_PV_ANTI_ISLANDING_TRIP'
  | 'ISLANDED_PV_SURPLUS_CHARGE'
  | 'ISLANDED_PV_CURTAILMENT'
  | 'ISLANDED_BESS_BACKUP'
  | 'ISLANDED_LOAD_SHED_SOC'
  | 'ISLANDED_LOAD_SHED_PCS'
  | 'PV_SURPLUS_CHARGE'
  | 'PV_SURPLUS_EXPORT'
  | 'PV_SURPLUS_CURTAIL'
  | 'PEAK_SHAVING_DISCHARGE'
  | 'PEAK_SHAVING_HC_PRECHARGE'
  | 'ARBITRAGE_HC_PRECHARGE'
  | 'ARBITRAGE_HPT_DISCHARGE'
  | 'SELF_CONSUMPTION_DISCHARGE'
  | 'GRID_SUPPLY_NORMAL';

export interface SiteConfig {
  pvDcCapacityKwp: number;
  pvAcInverterKw: number;
  bessCapacityKwh: number;
  bessMaxPowerKw: number;
  bessRoundTripEff: number;
  socMinPct: number;
  socMaxPct: number;
  initialSocPct: number;
  subscribedPowerKw: number;
  powerFactor: number;
  co2FactorKgPerKwh: number;
}

export interface PresetProfile {
  id: PresetId;
  loadKw: readonly number[]; // length 96
  irradianceWm2: readonly number[]; // length 96
  ambientTempC: readonly number[]; // length 96
}

export interface FaultEvent {
  type: FaultType;
  startStep: number; // 0..95 inclusive
  endStep: number | null; // inclusive end step for bounded faults (e.g. cloud_transient = startStep + 3), null = until end of day
}

export interface SimulationInput {
  site: SiteConfig;
  presetId: PresetId;
  strategy: EmsStrategy;
  season: TariffSeason;
  exportMode: ExportMode;
  faults: readonly FaultEvent[];
}

export interface StepTelemetry {
  stepIndex: number; // 0..95
  timeLabel: string; // "HH:MM"
  dtHours: number; // 0.25
  tariffPeriod: TariffPeriod;
  importRateMadPerKwh: number;
  exportRateMadPerKwh: number;
  irradianceWm2: number;
  effectiveIrradianceWm2: number;
  ambientTempC: number;
  cellTempC: number;
  loadDemandKw: number;
  loadServedKw: number;
  loadShedKw: number;
  pvDcKw: number;
  pvAvailableKw: number;
  pvUsedKw: number;
  pvCurtailedKw: number;
  bessChargeKw: number;
  bessDischargeKw: number;
  bessNetKw: number; // >0 DISCHARGE, <0 CHARGE
  bessMode: BessMode;
  socStartPct: number;
  socEndPct: number;
  efcDelta: number;
  cumulativeEfc: number;
  gridImportKw: number;
  gridExportKw: number;
  gridNetKw: number; // >0 IMPORT, <0 EXPORT
  gridMode: GridMode;
  isIslanded: boolean;
  isPvAntiIslandingTrip: boolean;
  isOvershoot: boolean;
  dispatchReasonCode: DispatchReasonCode;
  balanceResidualKw: number;
  importCostMad: number;
  exportRevenueMad: number;
  stepNetCostMad: number;
  cumulativePrPct: number | null;
  activeFaults: FaultType[];
}

export interface AlarmEntry {
  id: string;
  stepIndex: number;
  timeLabel: string;
  severity: AlarmSeverity;
  source: string;
  code: string;
  messageEn: string;
  messageFr: string;
}

export interface CostBreakdownByPeriod {
  hcImportCostMad: number;
  hplImportCostMad: number;
  hptImportCostMad: number;
  exportCreditMad: number;
}

export interface ScenarioSummary {
  totalLoadDemandKwh: number;
  totalLoadServedKwh: number;
  totalLoadShedKwh: number;
  totalPvAvailableKwh: number;
  totalPvUsedKwh: number;
  totalPvCurtailedKwh: number;
  totalGridImportKwh: number;
  totalGridExportKwh: number;
  peakGridImportKw: number;
  dailyEnergyCostMad: number; // sum(importCost - exportRevenue)
  finalSocPct: number;
  storedEnergyDeltaKwh: number;
  storedEnergyValuationMad: number;
  socAdjustedNetDailyCostMad: number;
  triggeredMonthlyOvershootPenaltyMad: number;
  selfConsumptionRatePct: number;
  autoproductionRatePct: number;
  bessEfc: number;
  co2EmissionsKg: number;
  co2AvoidedKg: number;
  dailyPrPct: number | null;
  maxBalanceResidualKw: number;
  costBreakdown: CostBreakdownByPeriod;
}

export interface SimulationResult {
  input: SimulationInput;
  steps: StepTelemetry[];
  alarms: AlarmEntry[];
  summary: ScenarioSummary;
  computeTimeMs: number;
}

export interface ThreeScenarioComparison {
  gridOnly: SimulationResult;
  pvOnly: SimulationResult;
  atlasEms: SimulationResult;
}

export const STEPS_PER_DAY = 96;
export const DT_HOURS = 0.25;

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  pvDcCapacityKwp: 500,
  pvAcInverterKw: 450,
  bessCapacityKwh: 400,
  bessMaxPowerKw: 200,
  bessRoundTripEff: 0.90,
  socMinPct: 15,
  socMaxPct: 95,
  initialSocPct: 50,
  subscribedPowerKw: 350,
  powerFactor: 0.90,
  co2FactorKgPerKwh: 0.65,
};

export function formatStepTime(stepIndex: number): string {
  const clamped = Math.max(0, Math.min(STEPS_PER_DAY - 1, Math.floor(stepIndex)));
  const totalMinutes = clamped * 15;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}
