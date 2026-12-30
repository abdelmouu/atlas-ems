import { describe, expect, it } from 'vitest';
import { getPreset } from '../src/data/presets';
import { getBessOneWayEfficiency } from '../src/engine/bessModel';
import { computeBaselineLookahead } from '../src/engine/emsSolver';
import { createFaultEvent } from '../src/engine/faultManager';
import { runSimulation, runThreeScenarioComparison } from '../src/engine/simulator';
import {
  DEFAULT_SITE_CONFIG,
  EmsStrategy,
  ExportMode,
  FaultType,
  PresetId,
  STEPS_PER_DAY,
} from '../src/engine/types';

const PRESETS: PresetId[] = ['agadir_agro', 'cold_storage', 'cloudy_day'];
const STRATEGIES: EmsStrategy[] = ['self_consumption', 'peak_shaving', 'tariff_arbitrage'];
const EXPORT_MODES: ExportMode[] = ['zero_export', 'law_82_21'];
const FAULTS: FaultType[] = [
  'cloud_transient',
  'pv_string_fault',
  'inverter_derating',
  'grid_outage',
];

describe('EMS Strategies, Power Conservation & Boot Requirements', () => {
  it('enforces |balanceResidual| < 1e-6 kW, mutual exclusivity, and SoC [15%, 95%] across ALL combinations', () => {
    for (const season of ['winter', 'summer'] as const) {
      for (const presetId of PRESETS) {
        for (const strategy of STRATEGIES) {
          for (const exportMode of EXPORT_MODES) {
            // Baseline run (no faults)
            const baseRes = runSimulation({
              site: DEFAULT_SITE_CONFIG,
              presetId,
              strategy,
              season,
              exportMode,
              faults: [],
            });
            expect(baseRes.steps).toHaveLength(STEPS_PER_DAY);
            expect(baseRes.summary.maxBalanceResidualKw).toBeLessThan(1e-6);

            for (const step of baseRes.steps) {
              const residual =
                step.loadServedKw -
                (step.pvUsedKw +
                  step.bessDischargeKw -
                  step.bessChargeKw +
                  step.gridImportKw -
                  step.gridExportKw);
              expect(Math.abs(residual)).toBeLessThan(1e-6);
              expect(step.bessChargeKw * step.bessDischargeKw).toBe(0);
              expect(step.gridImportKw * step.gridExportKw).toBe(0);
              expect(step.loadShedKw).toBe(0);
              expect(step.socEndPct).toBeGreaterThanOrEqual(DEFAULT_SITE_CONFIG.socMinPct - 1e-9);
              expect(step.socEndPct).toBeLessThanOrEqual(DEFAULT_SITE_CONFIG.socMaxPct + 1e-9);
            }

            // All 4 fault scenarios injected at step 46
            for (const faultType of FAULTS) {
              const faultRes = runSimulation({
                site: DEFAULT_SITE_CONFIG,
                presetId,
                strategy,
                season,
                exportMode,
                faults: [createFaultEvent(faultType, 46)],
              });
              expect(faultRes.summary.maxBalanceResidualKw).toBeLessThan(1e-6);
              for (const step of faultRes.steps) {
                expect(Math.abs(step.balanceResidualKw)).toBeLessThan(1e-6);
                expect(step.bessChargeKw * step.bessDischargeKw).toBe(0);
                expect(step.gridImportKw * step.gridExportKw).toBe(0);
                expect(step.socEndPct).toBeGreaterThanOrEqual(DEFAULT_SITE_CONFIG.socMinPct - 1e-9);
                expect(step.socEndPct).toBeLessThanOrEqual(DEFAULT_SITE_CONFIG.socMaxPct + 1e-9);
              }
            }
          }
        }
      }
    }
  });

  it('maintains strict AC-to-DC-to-AC round-trip dimensional consistency in baseline lookahead', () => {
    const preset = getPreset('agadir_agro');
    const lookahead = computeBaselineLookahead(DEFAULT_SITE_CONFIG, preset, 'winter');
    const eta = getBessOneWayEfficiency(DEFAULT_SITE_CONFIG);

    expect(lookahead.expectedPvSurplusAcKwh).toBeGreaterThan(100);
    expect(lookahead.expectedPvStoredDcKwh).toBeCloseTo(
      lookahead.expectedPvSurplusAcKwh * eta,
      8
    );
    expect(lookahead.expectedPvRecoverableAcKwh).toBeCloseTo(
      lookahead.expectedPvSurplusAcKwh * eta * eta,
      8
    );
    expect(lookahead.expectedPvRecoverableAcKwh).toBeCloseTo(
      lookahead.expectedPvSurplusAcKwh * DEFAULT_SITE_CONFIG.bessRoundTripEff,
      8
    );

    const expectedRawTarget =
      DEFAULT_SITE_CONFIG.socMaxPct -
      (lookahead.expectedPvStoredDcKwh / DEFAULT_SITE_CONFIG.bessCapacityKwh) * 100;
    const expectedClamped = Math.max(45, Math.min(88, expectedRawTarget));
    expect(lookahead.socTargetHcArbitragePct).toBeCloseTo(expectedClamped, 8);
  });

  it('guarantees active BESS CHARGING (not IDLE) at boot stepIndex = 46 (11:30) on default settings', () => {
    const res = runSimulation({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'peak_shaving',
      season: 'winter',
      exportMode: 'zero_export',
      faults: [],
    });
    const bootStep = res.steps[46];
    expect(bootStep.timeLabel).toBe('11:30');
    expect(bootStep.bessChargeKw).toBeGreaterThan(50);
    expect(bootStep.bessDischargeKw).toBe(0);
    expect(bootStep.bessNetKw).toBeLessThan(-50);
    expect(bootStep.bessMode).toBe('CHARGE');
    expect(bootStep.pvAvailableKw).toBeGreaterThan(bootStep.loadDemandKw);
    expect(bootStep.dispatchReasonCode).toBe('PV_SURPLUS_CHARGE');
  });

  it('Peak Shaving keeps peak grid import <= 350 kW and eliminates overshoot penalty on agadir_agro', () => {
    const comp = runThreeScenarioComparison({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'peak_shaving',
      season: 'winter',
      exportMode: 'zero_export',
      faults: [],
    });

    // Baseline and PV Only both exceed 350 kW during evening peak
    expect(comp.gridOnly.summary.peakGridImportKw).toBeGreaterThan(350);
    expect(comp.gridOnly.summary.triggeredMonthlyOvershootPenaltyMad).toBeGreaterThan(0);
    expect(comp.pvOnly.summary.peakGridImportKw).toBeGreaterThan(350);
    expect(comp.pvOnly.summary.triggeredMonthlyOvershootPenaltyMad).toBeGreaterThan(0);

    // Peak Shaving strictly eliminates overshoot
    expect(comp.atlasEms.summary.peakGridImportKw).toBeLessThanOrEqual(350 + 1e-6);
    expect(comp.atlasEms.summary.triggeredMonthlyOvershootPenaltyMad).toBe(0);
  });

  it('Tariff Arbitrage beats Grid Only on SoC-adjusted cost and avoids charging to 95% during HC before solar surplus', () => {
    for (const presetId of PRESETS) {
      const comp = runThreeScenarioComparison({
        site: DEFAULT_SITE_CONFIG,
        presetId,
        strategy: 'tariff_arbitrage',
        season: 'winter',
        exportMode: 'zero_export',
        faults: [],
      });

      expect(comp.atlasEms.summary.socAdjustedNetDailyCostMad).toBeLessThan(
        comp.gridOnly.summary.socAdjustedNetDailyCostMad
      );

      // Morning HC steps (0..27, 00:00-06:45) must NOT blindly charge to 95% before solar surplus
      const maxMorningHcSoc = Math.max(...comp.atlasEms.steps.slice(0, 28).map((s) => s.socEndPct));
      expect(maxMorningHcSoc).toBeLessThanOrEqual(88.01);
    }
  });

  it('executes a full 96-step simulation synchronously in < 5 ms', () => {
    // Warm up JIT
    for (let i = 0; i < 5; i++) {
      runSimulation({
        site: DEFAULT_SITE_CONFIG,
        presetId: 'agadir_agro',
        strategy: 'peak_shaving',
        season: 'winter',
        exportMode: 'zero_export',
        faults: [],
      });
    }

    const res = runSimulation({
      site: DEFAULT_SITE_CONFIG,
      presetId: 'agadir_agro',
      strategy: 'peak_shaving',
      season: 'winter',
      exportMode: 'zero_export',
      faults: [],
    });
    expect(res.computeTimeMs).toBeLessThan(5);
  });
});
