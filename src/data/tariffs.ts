import { TariffPeriod, TariffSeason } from '../engine/types';

/**
 * Moroccan ONEE Tarif General Moyenne Tension (MTG / 22 kV) - Official TTC (VAT 20%)
 * (BO n° 6288 / official ONEE MT publication) and ANRE Decision 04/26 (2026-2027)
 * Law 82-21 surplus feed-in tariffs (ex-tax / ex-TSS).
 * Note: Tariff time windows follow GMT and shift by +1h under GMT+1.
 */
export const ONEE_MT_TARIFF_SOURCE = 'ONEE Tarif General Moyenne Tension (MTG / 22 kV, BO n° 6288)';
export const ONEE_MT_TARIFF_VERSION = 'MTG 22 kV TTC (VAT 20%, GMT basis)';
export const ANRE_DECISION_REF = 'ANRE Decision 04/26 (2026-2027)';

export const ONEE_MT_IMPORT_RATES_MAD_TTC: Readonly<Record<TariffPeriod, number>> = {
  HC: 0.7398,
  HPL: 1.0101,
  HPT: 1.4157,
};

export const ANRE_LAW_82_21_EXPORT_RATES_MAD: Readonly<Record<TariffPeriod, number>> = {
  HC: 0.18,
  HPL: 0.18,
  HPT: 0.21,
};

export const ONEE_MT_ANNUAL_FIXED_DEMAND_MAD_PER_KVA = 512.62;
export const ONEE_MT_MONTHLY_FIXED_DEMAND_MAD_PER_KVA = ONEE_MT_ANNUAL_FIXED_DEMAND_MAD_PER_KVA / 12;
export const ONEE_MT_OVERSHOOT_MULTIPLIER = 1.5;

export const LAW_82_21_DAILY_EXPORT_CAP_RATIO = 0.20;

export interface SeasonSchedule {
  season: TariffSeason;
  hptStartHour: number;
  hptEndHour: number;
  hplStartHour: number;
  hplEndHour: number;
}

export const ONEE_SEASON_SCHEDULES: Readonly<Record<TariffSeason, SeasonSchedule>> = {
  winter: {
    season: 'winter',
    hplStartHour: 7,
    hplEndHour: 17,
    hptStartHour: 17,
    hptEndHour: 22,
  },
  summer: {
    season: 'summer',
    hplStartHour: 7,
    hplEndHour: 18,
    hptStartHour: 18,
    hptEndHour: 23,
  },
};
