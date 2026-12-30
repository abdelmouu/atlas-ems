import { describe, expect, it } from 'vitest';
import { PRESETS } from '../src/data/presets';
import {
  ANRE_LAW_82_21_EXPORT_RATES_MAD,
  ONEE_MT_ANNUAL_FIXED_DEMAND_MAD_PER_KVA,
  ONEE_MT_IMPORT_RATES_MAD_TTC,
} from '../src/data/tariffs';
import {
  applyBessStep,
  getBessOneWayEfficiency,
  getMaxBessChargeKw,
  getMaxBessDischargeKw,
} from '../src/engine/bessModel';
import {
  computeCellTempC,
  computePerformanceRatioPct,
  computePvStep,
  PV_SYSTEM_DERATE,
} from '../src/engine/pvModel';
import {
  computeMonthlyOvershootPenaltyMad,
  computeStoredEnergyValuationMad,
  getExportRateMadPerKwh,
  getImportRateMadPerKwh,
  getTariffPeriod,
} from '../src/engine/tariffModel';
import { DEFAULT_SITE_CONFIG, DT_HOURS, STEPS_PER_DAY } from '../src/engine/types';

describe('PV Thermal & Inverter Physics Model', () => {
  it('computes NOCT cell temperature accurately (NOCT = 45 C)', () => {
    // At G = 800 W/m2, T_amb = 25 C -> T_cell = 25 + (25 / 800) * 800 = 50 C
    expect(computeCellTempC(25, 800)).toBeCloseTo(50, 6);
    // At G = 0 W/m2, T_cell = T_amb
    expect(computeCellTempC(18.5, 0)).toBeCloseTo(18.5, 6);
    // At G = 960 W/m2, T_amb = 28 C -> T_cell = 28 + 30 = 58 C
    expect(computeCellTempC(28, 960)).toBeCloseTo(58, 6);
  });

  it('uses systemDerate = 0.86 and produces realistic clear-sky daily PR in [78%, 83%]', () => {
    expect(PV_SYSTEM_DERATE).toBe(0.86);

    for (const presetId of ['agadir_agro', 'cold_storage'] as const) {
      const preset = PRESETS[presetId];
      let ePvAvailKwh = 0;
      let cumIrrKwhPerM2 = 0;

      for (let t = 0; t < STEPS_PER_DAY; t++) {
        const g = preset.irradianceWm2[t];
        const tAmb = preset.ambientTempC[t];
        const res = computePvStep({
          site: DEFAULT_SITE_CONFIG,
          irradianceWm2: g,
          ambientTempC: tAmb,
        });
        ePvAvailKwh += res.pvAvailableKw * DT_HOURS;
        cumIrrKwhPerM2 += (g / 1000) * DT_HOURS;
      }

      const pr = computePerformanceRatioPct(
        ePvAvailKwh,
        DEFAULT_SITE_CONFIG.pvDcCapacityKwp,
        cumIrrKwhPerM2
      );
      expect(pr).not.toBeNull();
      expect(pr!).toBeGreaterThanOrEqual(78);
      expect(pr!).toBeLessThanOrEqual(83);
    }
  });

  it('returns null PR when cumulative irradiance is zero', () => {
    expect(computePerformanceRatioPct(0, 500, 0)).toBeNull();
  });

  it('respects inverter AC clipping and fault multipliers', () => {
    const base = computePvStep({
      site: DEFAULT_SITE_CONFIG,
      irradianceWm2: 960,
      ambientTempC: 25,
    });
    const stringFault = computePvStep({
      site: DEFAULT_SITE_CONFIG,
      irradianceWm2: 960,
      ambientTempC: 25,
      stringFaultMultiplier: 0.75,
    });
    expect(stringFault.pvAvailableKw).toBeCloseTo(base.pvAvailableKw * 0.75, 5);

    const derated = computePvStep({
      site: DEFAULT_SITE_CONFIG,
      irradianceWm2: 960,
      ambientTempC: 25,
      inverterDeratingMultiplier: 0.6,
    });
    // 60% of 450 kW AC = 270 kW
    expect(derated.pvAvailableKw).toBeCloseTo(270, 5);
  });
});

describe('BESS SoC Update, Efficiency & Bounds Model', () => {
  const site = DEFAULT_SITE_CONFIG;
  const eta = Math.sqrt(0.9);

  it('uses exact one-way efficiency sqrt(0.90)', () => {
    expect(getBessOneWayEfficiency(site)).toBeCloseTo(eta, 10);
  });

  it('computes exact charging deltaSoC and EFC', () => {
    // Charge at 100 kW for 0.25 h from 50% SoC on 400 kWh BESS
    const res = applyBessStep(site, 50, -100, DT_HOURS);
    const expectedDeltaSoc = ((100 * eta * 0.25) / 400) * 100;
    const expectedEfc = (100 * eta * 0.25) / (2 * 400);

    expect(res.bessChargeKw).toBeCloseTo(100, 8);
    expect(res.bessDischargeKw).toBe(0);
    expect(res.bessNetKw).toBeCloseTo(-100, 8);
    expect(res.bessMode).toBe('CHARGE');
    expect(res.socEndPct).toBeCloseTo(50 + expectedDeltaSoc, 8);
    expect(res.efcDelta).toBeCloseTo(expectedEfc, 10);
    expect(res.bessChargeKw * res.bessDischargeKw).toBe(0);
  });

  it('computes exact discharging deltaSoC and EFC', () => {
    // Discharge at 120 kW for 0.25 h from 50% SoC on 400 kWh BESS
    const res = applyBessStep(site, 50, 120, DT_HOURS);
    const expectedDeltaSoc = -((120 * 0.25) / (eta * 400)) * 100;
    const expectedEfc = (120 * 0.25) / eta / (2 * 400);

    expect(res.bessDischargeKw).toBeCloseTo(120, 8);
    expect(res.bessChargeKw).toBe(0);
    expect(res.bessNetKw).toBeCloseTo(120, 8);
    expect(res.bessMode).toBe('DISCHARGE');
    expect(res.socEndPct).toBeCloseTo(50 + expectedDeltaSoc, 8);
    expect(res.efcDelta).toBeCloseTo(expectedEfc, 10);
    expect(res.bessChargeKw * res.bessDischargeKw).toBe(0);
  });

  it('strictly caps power before updating SoC so bounds [15%, 95%] are never violated', () => {
    // Attempt massive charge near 95% ceiling
    const nearFull = applyBessStep(site, 94, -200, DT_HOURS);
    expect(nearFull.socEndPct).toBeLessThanOrEqual(95);
    expect(nearFull.socEndPct).toBeCloseTo(95, 8);
    const expectedMaxChg = ((1 / 100) * 400) / (eta * 0.25);
    expect(nearFull.bessChargeKw).toBeCloseTo(expectedMaxChg, 6);
    expect(getMaxBessChargeKw(site, 95, DT_HOURS)).toBe(0);

    // Attempt massive discharge near 15% floor
    const nearEmpty = applyBessStep(site, 16, 200, DT_HOURS);
    expect(nearEmpty.socEndPct).toBeGreaterThanOrEqual(15);
    expect(nearEmpty.socEndPct).toBeCloseTo(15, 8);
    const expectedMaxDis = ((1 / 100) * 400 * eta) / 0.25;
    expect(nearEmpty.bessDischargeKw).toBeCloseTo(expectedMaxDis, 6);
    expect(getMaxBessDischargeKw(site, 15, DT_HOURS)).toBe(0);

    // At exact bounds, requested charge/discharge results in 0 power
    expect(applyBessStep(site, 95, -150, DT_HOURS).bessChargeKw).toBe(0);
    expect(applyBessStep(site, 15, 150, DT_HOURS).bessDischargeKw).toBe(0);
  });
});

describe('Moroccan ONEE MTG (22 kV) Tariff & Presets Validation', () => {
  it('enforces official ONEE MTG TTC import rates, demand charge, and ANRE 04/26 export rates', () => {
    expect(ONEE_MT_IMPORT_RATES_MAD_TTC.HC).toBe(0.7398);
    expect(ONEE_MT_IMPORT_RATES_MAD_TTC.HPL).toBe(1.0101);
    expect(ONEE_MT_IMPORT_RATES_MAD_TTC.HPT).toBe(1.4157);
    expect(ONEE_MT_ANNUAL_FIXED_DEMAND_MAD_PER_KVA).toBe(512.62);
    expect(ANRE_LAW_82_21_EXPORT_RATES_MAD.HC).toBe(0.18);
    expect(ANRE_LAW_82_21_EXPORT_RATES_MAD.HPL).toBe(0.18);
    expect(ANRE_LAW_82_21_EXPORT_RATES_MAD.HPT).toBe(0.21);
    expect(getImportRateMadPerKwh('HPT')).toBe(1.4157);
    expect(getImportRateMadPerKwh('HPL')).toBe(1.0101);
    expect(getExportRateMadPerKwh('HPT', 'zero_export')).toBe(0);
    expect(getExportRateMadPerKwh('HPT', 'law_82_21')).toBe(0.21);
    expect(getExportRateMadPerKwh('HPL', 'law_82_21')).toBe(0.18);
  });

  it('maps winter and summer TOU periods accurately across all 96 steps', () => {
    // Winter (GMT): HC 22:00-07:00, HPL 07:00-17:00, HPT 17:00-22:00
    expect(getTariffPeriod(0, 'winter')).toBe('HC'); // 00:00
    expect(getTariffPeriod(27, 'winter')).toBe('HC'); // 06:45
    expect(getTariffPeriod(28, 'winter')).toBe('HPL'); // 07:00
    expect(getTariffPeriod(67, 'winter')).toBe('HPL'); // 16:45
    expect(getTariffPeriod(68, 'winter')).toBe('HPT'); // 17:00
    expect(getTariffPeriod(87, 'winter')).toBe('HPT'); // 21:45
    expect(getTariffPeriod(88, 'winter')).toBe('HC'); // 22:00

    // Summer (GMT): HC 23:00-07:00, HPL 07:00-18:00, HPT 18:00-23:00
    expect(getTariffPeriod(27, 'summer')).toBe('HC'); // 06:45
    expect(getTariffPeriod(28, 'summer')).toBe('HPL'); // 07:00
    expect(getTariffPeriod(71, 'summer')).toBe('HPL'); // 17:45
    expect(getTariffPeriod(72, 'summer')).toBe('HPT'); // 18:00
    expect(getTariffPeriod(91, 'summer')).toBe('HPT'); // 22:45
    expect(getTariffPeriod(92, 'summer')).toBe('HC'); // 23:00
  });

  it('computes hypothetical monthly RDPS overshoot exposure and stored energy delta valuation accurately', () => {
    expect(computeMonthlyOvershootPenaltyMad(350, 350, 0.9)).toBe(0);
    // 390 kW peak vs 350 kW subscribed -> 40 kW / 0.90 kVA * (512.62/12) * 1.5
    const expectedPenalty = (40 / 0.9) * (ONEE_MT_ANNUAL_FIXED_DEMAND_MAD_PER_KVA / 12) * 1.5;
    expect(computeMonthlyOvershootPenaltyMad(390, 350, 0.9)).toBeCloseTo(expectedPenalty, 6);

    // Stored energy valuation: +20% on 400 kWh = +80 kWh * 0.7398 MAD TTC/kWh
    const val = computeStoredEnergyValuationMad(50, 70, 400);
    expect(val.deltaStoredKwh).toBeCloseTo(80, 6);
    expect(val.valuationMad).toBeCloseTo(80 * 0.7398, 6);
  });

  it('provides complete 96-step industrial presets with strong midday PV surplus at step 46 on agadir_agro', () => {
    for (const preset of Object.values(PRESETS)) {
      expect(preset.loadKw).toHaveLength(STEPS_PER_DAY);
      expect(preset.irradianceWm2).toHaveLength(STEPS_PER_DAY);
      expect(preset.ambientTempC).toHaveLength(STEPS_PER_DAY);
      expect(Math.min(...preset.loadKw)).toBeGreaterThan(0);
      expect(Math.min(...preset.irradianceWm2)).toBeGreaterThanOrEqual(0);
    }

    // Verify Agadir Agro has 120-170 kW midday PV surplus at step 46 (11:30)
    const agadir = PRESETS.agadir_agro;
    const pv46 = computePvStep({
      site: DEFAULT_SITE_CONFIG,
      irradianceWm2: agadir.irradianceWm2[46],
      ambientTempC: agadir.ambientTempC[46],
    });
    const surplus46 = pv46.pvAvailableKw - agadir.loadKw[46];
    expect(surplus46).toBeGreaterThanOrEqual(120);
    expect(surplus46).toBeLessThanOrEqual(170);
  });
});
