import { TariffPeriod, TariffSeason } from '../engine/types';

/**
 * Moroccan ONEE Medium Voltage (MT) General Tariff - 2026 Official TTC (VAT 20%)
 * and ANRE Decision 04/26 (2026-2027) Law 82-21 Surplus Feed-In Tariffs.
 */
export const ONEE_MT_IMPORT_RATES_MAD_TTC: Readonly<Record<TariffPeriod, number>> = {
  HC: 0.7131,
  HP: 0.9736,
  HPT: 1.3645,
};

export const ANRE_LAW_82_21_EXPORT_RATES_MAD: Readonly<Record<TariffPeriod, number>> = {
  HC: 0.18,
  HP: 0.18,
  HPT: 0.21,
};

export const ONEE_MT_ANNUAL_FIXED_DEMAND_MAD_PER_KVA = 494.09;
export const ONEE_MT_MONTHLY_FIXED_DEMAND_MAD_PER_KVA = ONEE_MT_ANNUAL_FIXED_DEMAND_MAD_PER_KVA / 12;
export const ONEE_MT_OVERSHOOT_MULTIPLIER = 1.5;

export const LAW_82_21_DAILY_EXPORT_CAP_RATIO = 0.20;

export interface SeasonSchedule {
  season: TariffSeason;
  hptStartHour: number;
  hptEndHour: number;
  hpStartHour: number;
  hpEndHour: number;
}

export const ONEE_SEASON_SCHEDULES: Readonly<Record<TariffSeason, SeasonSchedule>> = {
  winter: {
    season: 'winter',
    hpStartHour: 7,
    hpEndHour: 17,
    hptStartHour: 17,
    hptEndHour: 22,
  },
  summer: {
    season: 'summer',
    hpStartHour: 7,
    hpEndHour: 18,
    hptStartHour: 18,
    hptEndHour: 23,
  },
};
