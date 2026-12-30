import { describe, expect, it } from 'vitest';
import { buildTelemetryCsv, CSV_HEADERS, CSV_UTF8_BOM } from '../src/engine/csvExporter';
import { runSimulation, runThreeScenarioComparison } from '../src/engine/simulator';
import { DEFAULT_SITE_CONFIG, SiteConfig } from '../src/engine/types';

describe('Export Policies, 3-Scenario Comparison & CSV Export', () => {
  it('Zero-Export strictly enforces gridExportKw === 0 at every step', () => {
    const res = runSimulation({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'peak_shaving',
      season: 'winter',
      exportMode: 'zero_export',
      faults: [],
    });

    for (const step of res.steps) {
      expect(step.gridExportKw).toBe(0);
      expect(step.exportRevenueMad).toBe(0);
    }
    expect(res.summary.totalGridExportKwh).toBe(0);
    expect(res.summary.totalPvCurtailedKwh).toBeGreaterThan(0);
  });

  it('Law 82-21 enforces 20% daily energy cap without an artificial 20% inverter power cap and applies 0.18 / 0.21 MAD/kWh credit', () => {
    // Use large PV (900 kWp, 810 kW AC) and small BESS (100 kWh) so midday surplus easily exceeds 20% of PV daily energy
    const oversizedPvSite: SiteConfig = {
      ...DEFAULT_SITE_CONFIG,
      pvDcCapacityKwp: 900,
      pvAcInverterKw: 810,
      bessCapacityKwh: 100,
      bessMaxPowerKw: 50,
    };

    const res = runSimulation({
      site: oversizedPvSite,
      presetId: 'agadir_agro',
      strategy: 'self_consumption',
      season: 'winter',
      exportMode: 'law_82_21',
      faults: [],
    });

    const maxExportPowerKw = Math.max(...res.steps.map((s) => s.gridExportKw));
    // Must exceed 20% of inverter AC (162 kW) proving no artificial instantaneous 20% power cap
    expect(maxExportPowerKw).toBeGreaterThan(oversizedPvSite.pvAcInverterKw * 0.2);

    // Total exported energy must strictly satisfy <= 20% of total available PV energy
    expect(res.summary.totalGridExportKwh).toBeGreaterThan(0);
    expect(res.summary.totalGridExportKwh).toBeLessThanOrEqual(
      0.20 * res.summary.totalPvAvailableKwh + 1e-6
    );

    // Export revenue must equal sum of exportKwh * (0.18 for HC/HP, 0.21 for HPT)
    let expectedExportCredit = 0;
    for (const s of res.steps) {
      const rate = s.tariffPeriod === 'HPT' ? 0.21 : 0.18;
      expectedExportCredit += s.gridExportKw * 0.25 * rate;
    }
    expect(res.summary.costBreakdown.exportCreditMad).toBeCloseTo(expectedExportCredit, 6);
    expect(res.summary.costBreakdown.exportCreditMad).toBeGreaterThan(0);
  });

  it('3-Scenario Comparison runs real simulations and separates monthly overshoot penalty from daily energy cost', () => {
    const comp = runThreeScenarioComparison({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'peak_shaving',
      season: 'winter',
      exportMode: 'law_82_21',
      faults: [],
    });

    // Grid Only has 0 PV, 0 BESS
    expect(comp.gridOnly.summary.totalPvAvailableKwh).toBe(0);
    expect(comp.gridOnly.summary.bessEfc).toBe(0);
    expect(comp.gridOnly.summary.co2AvoidedKg).toBe(0);

    // PV Only has PV > 0, BESS = 0
    expect(comp.pvOnly.summary.totalPvAvailableKwh).toBeGreaterThan(1500);
    expect(comp.pvOnly.summary.bessEfc).toBe(0);
    expect(comp.pvOnly.summary.dailyEnergyCostMad).toBeLessThan(
      comp.gridOnly.summary.dailyEnergyCostMad
    );

    // AtlasEMS has both PV > 0 and BESS > 0, lower SoC-adjusted cost than Grid Only, and CO2 avoided > 0
    expect(comp.atlasEms.summary.bessEfc).toBeGreaterThan(0);
    expect(comp.atlasEms.summary.socAdjustedNetDailyCostMad).toBeLessThan(
      comp.gridOnly.summary.socAdjustedNetDailyCostMad
    );
    expect(comp.atlasEms.summary.co2AvoidedKg).toBeGreaterThan(0);

    // Daily Energy Cost must strictly equal HC + HPL + HPT import cost - Export credit (NO monthly penalty added)
    for (const scenario of [comp.gridOnly, comp.pvOnly, comp.atlasEms]) {
      const cb = scenario.summary.costBreakdown;
      const sumCost = cb.hcImportCostMad + cb.hplImportCostMad + cb.hptImportCostMad - cb.exportCreditMad;
      expect(scenario.summary.dailyEnergyCostMad).toBeCloseTo(sumCost, 6);
    }
  });

  it('CSV exporter starts with UTF-8 BOM and contains 97 lines (1 header + 96 steps)', () => {
    const res = runSimulation({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'peak_shaving',
      season: 'winter',
      exportMode: 'zero_export',
      faults: [],
    });

    const csv = buildTelemetryCsv(res.steps);
    expect(csv.startsWith(CSV_UTF8_BOM)).toBe(true);

    const withoutBom = csv.slice(1);
    const lines = withoutBom.split('\n');
    expect(lines).toHaveLength(97);
    expect(lines[0]).toBe(CSV_HEADERS.join(','));
    expect(lines[1].startsWith('00:00,')).toBe(true);
    expect(lines[96].startsWith('23:45,')).toBe(true);
  });
});
