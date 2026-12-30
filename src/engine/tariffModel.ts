import {
  ANRE_LAW_82_21_EXPORT_RATES_MAD,
  ONEE_MT_IMPORT_RATES_MAD_TTC,
  ONEE_MT_MONTHLY_FIXED_DEMAND_MAD_PER_KVA,
  ONEE_MT_OVERSHOOT_MULTIPLIER,
  ONEE_SEASON_SCHEDULES,
} from '../data/tariffs';
import { ExportMode, TariffPeriod, TariffSeason } from './types';

/**
 * Maps a 15-min stepIndex (0..95) and season to the official Moroccan ONEE MTG tariff period (GMT basis):
 * Winter (Oct-Mar): HC 22:00-07:00, HPL 07:00-17:00, HPT 17:00-22:00
 * Summer (Apr-Sep): HC 23:00-07:00, HPL 07:00-18:00, HPT 18:00-23:00
 */
export function getTariffPeriod(stepIndex: number, season: TariffSeason): TariffPeriod {
  const hour = Math.floor((stepIndex * 15) / 60) % 24;
  const schedule = ONEE_SEASON_SCHEDULES[season];

  if (hour >= schedule.hplStartHour && hour < schedule.hplEndHour) {
    return 'HPL';
  }
  if (hour >= schedule.hptStartHour && hour < schedule.hptEndHour) {
    return 'HPT';
  }
  return 'HC';
}

export function getImportRateMadPerKwh(period: TariffPeriod): number {
  return ONEE_MT_IMPORT_RATES_MAD_TTC[period];
}

export function getExportRateMadPerKwh(period: TariffPeriod, exportMode: ExportMode): number {
  if (exportMode === 'zero_export') {
    return 0;
  }
  return ANRE_LAW_82_21_EXPORT_RATES_MAD[period];
}

/**
 * Computes hypothetical monthly ONEE MTG subscribed power overshoot (RDPS) exposure (MAD TTC / month).
 * Never added into the 24-hour daily energy cost.
 */
export function computeMonthlyOvershootPenaltyMad(
  peakGridImportKw: number,
  subscribedPowerKw: number,
  powerFactor: number
): number {
  if (peakGridImportKw <= subscribedPowerKw + 1e-6) {
    return 0;
  }
  const overshootKw = peakGridImportKw - subscribedPowerKw;
  const overshootKva = overshootKw / powerFactor;
  return overshootKva * ONEE_MT_MONTHLY_FIXED_DEMAND_MAD_PER_KVA * ONEE_MT_OVERSHOOT_MULTIPLIER;
}

/**
 * Computes Stored Energy Delta Valuation at HC tariff (0.7398 MAD TTC/kWh):
 * positive if end-of-day SoC > initial SoC (extra stored energy value),
 * negative if battery was net discharged over the 24h day.
 */
export function computeStoredEnergyValuationMad(
  initialSocPct: number,
  finalSocPct: number,
  bessCapacityKwh: number
): { deltaStoredKwh: number; valuationMad: number } {
  if (bessCapacityKwh <= 0) {
    return { deltaStoredKwh: 0, valuationMad: 0 };
  }
  const deltaStoredKwh = ((finalSocPct - initialSocPct) / 100) * bessCapacityKwh;
  const valuationMad = deltaStoredKwh * ONEE_MT_IMPORT_RATES_MAD_TTC.HC;
  return { deltaStoredKwh, valuationMad };
}
