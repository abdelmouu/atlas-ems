import { useCallback, useEffect, useMemo, useState } from 'react';
import { ControlDrawer } from './components/layout/ControlDrawer';
import { PlaybackBar, PlaybackSpeed } from './components/layout/PlaybackBar';
import { SpecsModal } from './components/layout/SpecsModal';
import { TopHeader, ViewTab } from './components/layout/TopHeader';
import { AlarmsView } from './components/views/AlarmsView';
import { ComparisonView } from './components/views/ComparisonView';
import { CurvesView } from './components/views/CurvesView';
import { OperationsView } from './components/views/OperationsView';
import { buildTelemetryCsv } from './engine/csvExporter';
import { createFaultEvent } from './engine/faultManager';
import { runThreeScenarioComparison } from './engine/simulator';
import {
  DEFAULT_SITE_CONFIG,
  EmsStrategy,
  ExportMode,
  FaultEvent,
  FaultType,
  PresetId,
  SiteConfig,
  STEPS_PER_DAY,
  TariffSeason,
} from './engine/types';
import { useI18n } from './i18n/useI18n';

const BOOT_STEP_INDEX = 46; // 11:30 (active BESS CHARGING on default agadir_agro + peak_shaving)

const SPEED_INTERVAL_MS: Record<PlaybackSpeed, number> = {
  1: 600,
  5: 120,
  20: 30,
};

export default function App() {
  const { lang, setLang, t } = useI18n('en');

  // Navigation & overlay state
  const [activeTab, setActiveTab] = useState<ViewTab>('operations');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSpecsOpen, setIsSpecsOpen] = useState(false);

  // Locked initial load state per SPEC.md
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(BOOT_STEP_INDEX);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  // Simulation configuration state
  const [presetId, setPresetId] = useState<PresetId>('agadir_agro');
  const [strategy, setStrategy] = useState<EmsStrategy>('peak_shaving');
  const [season, setSeason] = useState<TariffSeason>('winter');
  const [exportMode, setExportMode] = useState<ExportMode>('zero_export');
  const [site, setSite] = useState<SiteConfig>({ ...DEFAULT_SITE_CONFIG });
  const [faults, setFaults] = useState<FaultEvent[]>([]);

  // Alarm acknowledgement state (keyed by alarm ID)
  const [ackedAlarmIds, setAckedAlarmIds] = useState<Set<string>>(() => new Set(['sys-init-0']));

  // Precompute all 96 steps across all 3 scenarios ONLY when parameters change (< 5 ms).
  // Playback strictly increments currentStepIndex without re-running the physics solver.
  const comparison = useMemo(
    () =>
      runThreeScenarioComparison({
        site,
        presetId,
        strategy,
        season,
        exportMode,
        faults,
      }),
    [site, presetId, strategy, season, exportMode, faults]
  );

  const activeSimulation = comparison.atlasEms;
  const currentStep = activeSimulation.steps[currentStepIndex] ?? activeSimulation.steps[BOOT_STEP_INDEX];

  // Zero-lag playback loop
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = SPEED_INTERVAL_MS[speed];
    const timer = window.setInterval(() => {
      setCurrentStepIndex((prev) => (prev + 1) % STEPS_PER_DAY);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, speed]);

  const handleToggleFault = useCallback(
    (type: FaultType) => {
      setFaults((prev) => {
        const exists = prev.some((f) => f.type === type);
        if (exists) {
          return prev.filter((f) => f.type !== type);
        }
        return [...prev, createFaultEvent(type, currentStepIndex)];
      });
    },
    [currentStepIndex]
  );

  const handleClearAllFaults = useCallback(() => {
    setFaults([]);
  }, []);

  const handleReset = useCallback(() => {
    setCurrentStepIndex(BOOT_STEP_INDEX);
    setIsPlaying(true);
    setSpeed(1);
    setFaults([]);
  }, []);

  const handleExportCsv = useCallback(() => {
    const csv = buildTelemetryCsv(activeSimulation.steps);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `atlasems_${presetId}_${strategy}_${season}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [activeSimulation.steps, presetId, strategy, season]);

  const handleAckAlarm = useCallback((id: string) => {
    setAckedAlarmIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const handleAckAll = useCallback(() => {
    setAckedAlarmIds((prev) => {
      const next = new Set(prev);
      for (const a of activeSimulation.alarms) {
        if (a.stepIndex <= currentStepIndex) {
          next.add(a.id);
        }
      }
      return next;
    });
  }, [activeSimulation.alarms, currentStepIndex]);

  const unackedAlarmCount = useMemo(
    () =>
      activeSimulation.alarms.filter(
        (a) => a.stepIndex <= currentStepIndex && !ackedAlarmIds.has(a.id)
      ).length,
    [activeSimulation.alarms, currentStepIndex, ackedAlarmIds]
  );

  const hasCriticalFault = useMemo(
    () => faults.some((f) => f.type === 'grid_outage'),
    [faults]
  );

  return (
    <div className="min-h-screen bg-canvas text-text-primary flex flex-col">
      <TopHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        presetId={presetId}
        isIslanded={currentStep.isIslanded}
        unackedAlarmCount={unackedAlarmCount}
        activeFaultCount={faults.length}
        hasCriticalFault={hasCriticalFault}
        lang={lang}
        onSetLang={setLang}
        onOpenSpecs={() => setIsSpecsOpen(true)}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        isDrawerOpen={isDrawerOpen}
        t={t}
      />

      <PlaybackBar
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((prev) => !prev)}
        speed={speed}
        onChangeSpeed={setSpeed}
        onReset={handleReset}
        currentStepIndex={currentStepIndex}
        onScrubStep={(idx) => setCurrentStepIndex(idx)}
        currentStep={currentStep}
        strategy={strategy}
        onChangeStrategy={setStrategy}
        onExportCsv={handleExportCsv}
        t={t}
      />

      <main className="flex-1 max-w-[1480px] w-full mx-auto px-3 py-3">
        {activeTab === 'operations' && (
          <OperationsView step={currentStep} site={site} t={t} />
        )}
        {activeTab === 'curves' && (
          <CurvesView
            steps={activeSimulation.steps}
            currentStepIndex={currentStepIndex}
            site={site}
            season={season}
            faults={faults}
            t={t}
          />
        )}
        {activeTab === 'comparison' && (
          <ComparisonView comparison={comparison} t={t} />
        )}
        {activeTab === 'alarms' && (
          <AlarmsView
            alarms={activeSimulation.alarms}
            currentStepIndex={currentStepIndex}
            currentTimeLabel={currentStep.timeLabel}
            ackedIds={ackedAlarmIds}
            onAckAlarm={handleAckAlarm}
            onAckAll={handleAckAll}
            lang={lang}
            t={t}
          />
        )}
      </main>

      <ControlDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        currentStepIndex={currentStepIndex}
        faults={faults}
        onToggleFault={handleToggleFault}
        onClearAllFaults={handleClearAllFaults}
        presetId={presetId}
        onChangePreset={setPresetId}
        season={season}
        onChangeSeason={setSeason}
        exportMode={exportMode}
        onChangeExportMode={setExportMode}
        site={site}
        onChangeSite={setSite}
        t={t}
      />

      <SpecsModal
        isOpen={isSpecsOpen}
        onClose={() => setIsSpecsOpen(false)}
        t={t}
      />
    </div>
  );
}
