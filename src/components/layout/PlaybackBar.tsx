import React from 'react';
import { Download, Pause, Play, RotateCcw } from 'lucide-react';
import { EmsStrategy, STEPS_PER_DAY, StepTelemetry } from '../../engine/types';
import { Translations } from '../../i18n/translations';

export type PlaybackSpeed = 1 | 5 | 20;

interface PlaybackBarProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  speed: PlaybackSpeed;
  onChangeSpeed: (speed: PlaybackSpeed) => void;
  onReset: () => void;
  currentStepIndex: number;
  onScrubStep: (stepIndex: number) => void;
  currentStep: StepTelemetry;
  strategy: EmsStrategy;
  onChangeStrategy: (strategy: EmsStrategy) => void;
  onExportCsv: () => void;
  t: Translations;
}

const SPEEDS: PlaybackSpeed[] = [1, 5, 20];
const STRATEGIES: EmsStrategy[] = ['self_consumption', 'peak_shaving', 'tariff_arbitrage'];

export const PlaybackBar: React.FC<PlaybackBarProps> = ({
  isPlaying,
  onTogglePlay,
  speed,
  onChangeSpeed,
  onReset,
  currentStepIndex,
  onScrubStep,
  currentStep,
  strategy,
  onChangeStrategy,
  onExportCsv,
  t,
}) => {
  const periodBadgeStyle =
    currentStep.tariffPeriod === 'HPT'
      ? 'bg-[#FEE2E2] text-critical border-critical'
      : currentStep.tariffPeriod === 'HPL'
        ? 'bg-[#FEF3C7] text-[#92400E] border-pv'
        : 'bg-[#DBEAFE] text-grid border-grid';

  return (
    <section
      aria-label="Simulation playback and strategy bar"
      className="bg-surface border-b border-border-subtle"
    >
      <div className="max-w-[1480px] mx-auto px-3 py-2 flex flex-wrap items-center justify-between gap-2.5">
        {/* Left group: Play/Pause, Speed, Reset */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePlay}
            className="px-2.5 py-1 text-xs font-semibold bg-text-primary text-instrument border border-text-primary flex items-center gap-1.5"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? t.playback.pause : t.playback.play}</span>
          </button>

          <div className="flex items-center border border-border-strong bg-instrument" role="group" aria-label={t.playback.speed}>
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangeSpeed(s)}
                className={`px-2 py-1 text-[11px] font-semibold tabular-nums-mono ${
                  speed === s
                    ? 'bg-header-strip text-text-primary'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onReset}
            title={t.playback.reset}
            className="px-2 py-1 text-xs font-medium bg-instrument border border-border-strong text-text-primary hover:bg-header-strip flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.playback.reset}</span>
          </button>
        </div>

        {/* Center group: Timestamp + Tariff pill + Time Slider (00:00 - 23:45) */}
        <div className="flex items-center gap-2.5 flex-1 min-w-[220px] max-w-[480px]">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="tabular-nums-mono text-sm font-semibold text-text-primary bg-instrument border border-border-strong px-2 py-0.5">
              {currentStep.timeLabel}
            </span>
            <span
              className={`tabular-nums-mono text-[10px] font-semibold px-1.5 py-0.5 border ${periodBadgeStyle}`}
            >
              {currentStep.tariffPeriod}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={STEPS_PER_DAY - 1}
            step={1}
            value={currentStepIndex}
            onChange={(e) => onScrubStep(Number(e.target.value))}
            aria-label="Simulation time step slider"
            className="scada-slider flex-1"
          />

          <span className="hidden sm:inline tabular-nums-mono text-[11px] text-text-secondary shrink-0">
            {currentStepIndex + 1}/{STEPS_PER_DAY}
          </span>
        </div>

        {/* Right group: EMS Strategy quick-selector + Export CSV */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="strategy-select"
              className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary hidden lg:inline"
            >
              {t.playback.strategy}
            </label>
            <select
              id="strategy-select"
              value={strategy}
              onChange={(e) => onChangeStrategy(e.target.value as EmsStrategy)}
              className="bg-instrument border border-border-strong px-2 py-1 text-xs font-semibold text-text-primary focus:outline-none"
            >
              {STRATEGIES.map((st) => (
                <option key={st} value={st}>
                  {t.strategies[st]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            className="px-2.5 py-1 text-xs font-semibold bg-instrument border border-border-strong text-text-primary hover:bg-header-strip flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.playback.exportCsv}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
