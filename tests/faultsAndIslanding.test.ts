import { describe, expect, it } from 'vitest';
import { createFaultEvent } from '../src/engine/faultManager';
import { runSimulation, runThreeScenarioComparison } from '../src/engine/simulator';
import {
  DEFAULT_SITE_CONFIG,
  EmsStrategy,
  ExportMode,
  FaultType,
} from '../src/engine/types';

const STRATEGIES: EmsStrategy[] = ['self_consumption', 'peak_shaving', 'tariff_arbitrage'];
const EXPORT_MODES: ExportMode[] = ['zero_export', 'law_82_21'];
const FAULTS: FaultType[] = [
  'cloud_transient',
  'pv_string_fault',
  'inverter_derating',
  'grid_outage',
];

describe('Strict Fault Causality & Islanding Protection', () => {
  it('guarantees steps 0..t-1 are bit-identical when injecting any fault at step t', () => {
    const injectStep = 50; // 12:30

    for (const strategy of STRATEGIES) {
      for (const exportMode of EXPORT_MODES) {
        const baseline = runSimulation({
          site: DEFAULT_SITE_CONFIG,
          presetId: 'agadir_agro',
          strategy,
          season: 'winter',
          exportMode,
          faults: [],
        });

        for (const faultType of FAULTS) {
          const faulted = runSimulation({
            site: DEFAULT_SITE_CONFIG,
            presetId: 'agadir_agro',
            strategy,
            season: 'winter',
            exportMode,
            faults: [createFaultEvent(faultType, injectStep)],
          });

          for (let s = 0; s < injectStep; s++) {
            expect(faulted.steps[s]).toEqual(baseline.steps[s]);
          }
        }
      }
    }
  });

  it('cloud_transient reduces irradiance by 70% for 4 steps and emits WARNING + INFO recovery alarms', () => {
    const t = 44; // 11:00
    const baseline = runSimulation({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'peak_shaving',
      season: 'winter',
      exportMode: 'zero_export',
      faults: [],
    });
    const res = runSimulation({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'peak_shaving',
      season: 'winter',
      exportMode: 'zero_export',
      faults: [createFaultEvent('cloud_transient', t)],
    });

    for (let k = t; k <= t + 3; k++) {
      expect(res.steps[k].effectiveIrradianceWm2).toBeCloseTo(
        baseline.steps[k].irradianceWm2 * 0.3,
        6
      );
      expect(res.steps[k].activeFaults).toContain('cloud_transient');
    }
    // Step t + 4 recovers
    expect(res.steps[t + 4].effectiveIrradianceWm2).toBeCloseTo(
      baseline.steps[t + 4].irradianceWm2,
      6
    );
    expect(res.steps[t + 4].activeFaults).not.toContain('cloud_transient');

    const warnAlarm = res.alarms.find((a) => a.code === 'ALM-PV-CLOUD' && a.stepIndex === t);
    const recAlarm = res.alarms.find((a) => a.code === 'ALM-PV-CLOUD-CLR' && a.stepIndex === t + 4);
    expect(warnAlarm?.severity).toBe('WARNING');
    expect(recAlarm?.severity).toBe('INFO');
  });

  it('pv_string_fault reduces PV DC by 25% from t onward and emits WARNING alarm', () => {
    const t = 46;
    const baseline = runSimulation({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'self_consumption',
      season: 'winter',
      exportMode: 'zero_export',
      faults: [],
    });
    const res = runSimulation({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'self_consumption',
      season: 'winter',
      exportMode: 'zero_export',
      faults: [createFaultEvent('pv_string_fault', t)],
    });

    expect(res.steps[t].pvDcKw).toBeCloseTo(baseline.steps[t].pvDcKw * 0.75, 5);
    expect(res.steps[55].pvDcKw).toBeCloseTo(baseline.steps[55].pvDcKw * 0.75, 5);
    const alarm = res.alarms.find((a) => a.code === 'ALM-PV-STR' && a.stepIndex === t);
    expect(alarm?.severity).toBe('WARNING');
  });

  it('inverter_derating caps PV AC output to 60% nominal (270 kW) and emits WARNING alarm', () => {
    const t = 44;
    const res = runSimulation({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'self_consumption',
      season: 'winter',
      exportMode: 'zero_export',
      faults: [createFaultEvent('inverter_derating', t)],
    });

    const cap = DEFAULT_SITE_CONFIG.pvAcInverterKw * 0.6; // 270 kW
    for (let k = t; k < 96; k++) {
      expect(res.steps[k].pvAvailableKw).toBeLessThanOrEqual(cap + 1e-6);
    }
    expect(res.steps[46].pvAvailableKw).toBeCloseTo(cap, 4);
    const alarm = res.alarms.find((a) => a.code === 'ALM-INV-DERATE' && a.stepIndex === t);
    expect(alarm?.severity).toBe('WARNING');
  });

  it('grid_outage forces pGridImport = 0 and pGridExport = 0, emits CRITICAL alarms, and sheds load at 15% SoC floor', () => {
    const t = 66; // 16:30 just before evening peak with zero PV soon
    const res = runSimulation({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'peak_shaving',
      season: 'winter',
      exportMode: 'law_82_21',
      faults: [createFaultEvent('grid_outage', t)],
    });

    let totalShed = 0;
    for (let k = t; k < 96; k++) {
      const step = res.steps[k];
      expect(step.isIslanded).toBe(true);
      expect(step.gridMode).toBe('ISLANDED');
      expect(step.gridImportKw).toBe(0);
      expect(step.gridExportKw).toBe(0);
      expect(step.socEndPct).toBeGreaterThanOrEqual(DEFAULT_SITE_CONFIG.socMinPct - 1e-9);
      expect(Math.abs(step.balanceResidualKw)).toBeLessThan(1e-6);
      totalShed += step.loadShedKw;
    }

    expect(totalShed).toBeGreaterThan(0);

    const outageAlarm = res.alarms.find((a) => a.code === 'ALM-GRID-LOSS' && a.stepIndex === t);
    const pcsShedAlarm = res.alarms.find((a) => a.code === 'ALM-LOAD-SHED-PCS');
    const socShedAlarm = res.alarms.find((a) => a.code === 'ALM-LOAD-SHED-SOC');
    expect(outageAlarm?.severity).toBe('CRITICAL');
    expect(pcsShedAlarm?.severity).toBe('CRITICAL');
    expect(socShedAlarm?.severity).toBe('CRITICAL');
    expect(socShedAlarm!.stepIndex).toBeGreaterThan(pcsShedAlarm!.stepIndex);
    expect(res.steps[socShedAlarm!.stepIndex].socEndPct).toBeCloseTo(
      DEFAULT_SITE_CONFIG.socMinPct,
      3
    );

    // Unserved energy must equal sum(loadShedKw * 0.25) and be > 0 during outage
    const expectedUnservedKwh = res.steps.reduce((acc, s) => acc + s.loadShedKw * s.dtHours, 0);
    expect(res.summary.totalLoadShedKwh).toBeGreaterThan(0);
    expect(res.summary.totalLoadShedKwh).toBeCloseTo(expectedUnservedKwh, 6);
  });

  it('PV Only anti-islanding trips PV to 0 kW and sheds 100% load during grid_outage while AtlasEMS grid-forming BESS maintains supply', () => {
    const t = 46; // 11:30 strong midday sun
    const comp = runThreeScenarioComparison({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'peak_shaving',
      season: 'winter',
      exportMode: 'zero_export',
      faults: [createFaultEvent('grid_outage', t)],
    });

    // PV Only has no grid-forming BESS -> anti-islanding trips PV & serves 0 kW from step t onward
    for (let k = t; k < 96; k++) {
      const pvStep = comp.pvOnly.steps[k];
      expect(pvStep.isIslanded).toBe(true);
      expect(pvStep.isPvAntiIslandingTrip).toBe(true);
      expect(pvStep.dispatchReasonCode).toBe('ISLANDED_PV_ANTI_ISLANDING_TRIP');
      expect(pvStep.pvUsedKw).toBe(0);
      expect(pvStep.pvCurtailedKw).toBeCloseTo(pvStep.pvAvailableKw, 6);
      expect(pvStep.loadServedKw).toBe(0);
      expect(pvStep.loadShedKw).toBeCloseTo(pvStep.loadDemandKw, 6);
      expect(pvStep.gridImportKw).toBe(0);
      expect(pvStep.gridExportKw).toBe(0);
      expect(pvStep.balanceResidualKw).toBe(0);
    }

    // AtlasEMS (with grid-forming BESS PCS) keeps serving 100% midday load at step 46
    const emsStep46 = comp.atlasEms.steps[t];
    expect(emsStep46.isIslanded).toBe(true);
    expect(emsStep46.isPvAntiIslandingTrip).toBe(false);
    expect(emsStep46.loadServedKw).toBeCloseTo(emsStep46.loadDemandKw, 6);
    expect(emsStep46.loadShedKw).toBe(0);
    expect(comp.atlasEms.summary.totalLoadShedKwh).toBeLessThan(
      comp.pvOnly.summary.totalLoadShedKwh
    );
  });

  it('[SYS-READY] alarm messages contain localized human-readable labels with zero raw snake_case enum IDs', () => {
    const forbiddenTokens = [
      'peak_shaving',
      'self_consumption',
      'tariff_arbitrage',
      'zero_export',
      'law_82_21',
    ];

    for (const strategy of STRATEGIES) {
      for (const exportMode of EXPORT_MODES) {
        const res = runSimulation({
          site: DEFAULT_SITE_CONFIG,
          presetId: 'agadir_agro',
          strategy,
          season: 'winter',
          exportMode,
          faults: [],
        });

        const sysReady = res.alarms.find((a) => a.code === 'SYS-READY');
        expect(sysReady).toBeDefined();
        for (const token of forbiddenTokens) {
          expect(sysReady!.messageEn).not.toContain(token);
          expect(sysReady!.messageFr).not.toContain(token);
        }
      }
    }
  });
});
