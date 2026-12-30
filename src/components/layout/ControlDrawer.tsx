import React, { useState } from 'react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import {
  DEFAULT_SITE_CONFIG,
  ExportMode,
  FaultEvent,
  FaultType,
  formatStepTime,
  PresetId,
  SiteConfig,
  TariffSeason,
} from '../../engine/types';
import { Translations } from '../../i18n/translations';

interface ControlDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentStepIndex: number;
  faults: readonly FaultEvent[];
  onToggleFault: (type: FaultType) => void;
  onClearAllFaults: () => void;
  presetId: PresetId;
  onChangePreset: (presetId: PresetId) => void;
  season: TariffSeason;
  onChangeSeason: (season: TariffSeason) => void;
  exportMode: ExportMode;
  onChangeExportMode: (mode: ExportMode) => void;
  site: SiteConfig;
  onChangeSite: (nextSite: SiteConfig) => void;
  t: Translations;
}

const FAULT_LIST: Array<{ type: FaultType; severity: 'WARNING' | 'CRITICAL' }> = [
  { type: 'cloud_transient', severity: 'WARNING' },
  { type: 'pv_string_fault', severity: 'WARNING' },
  { type: 'inverter_derating', severity: 'WARNING' },
  { type: 'grid_outage', severity: 'CRITICAL' },
];

const PRESET_IDS: PresetId[] = ['agadir_agro', 'cold_storage', 'cloudy_day'];

export const ControlDrawer: React.FC<ControlDrawerProps> = ({
  isOpen,
  onClose,
  currentStepIndex,
  faults,
  onToggleFault,
  onClearAllFaults,
  presetId,
  onChangePreset,
  season,
  onChangeSeason,
  exportMode,
  onChangeExportMode,
  site,
  onChangeSite,
  t,
}) => {
  const [sizingExpanded, setSizingExpanded] = useState(false);

  if (!isOpen) return null;

  const handlePvKwpChange = (pvDcCapacityKwp: number) => {
    // Spec: pvAcInverterKw auto-scales at 0.9 * pvDcCapacityKwp when PV kWp changes
    const autoInvKw = Math.round(pvDcCapacityKwp * 0.9);
    onChangeSite({
      ...site,
      pvDcCapacityKwp,
      pvAcInverterKw: Math.max(150, Math.min(900, autoInvKw)),
    });
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end items-end md:items-stretch">
      {/* Matte overlay */}
      <div
        className="fixed inset-0 bg-[#14191F]/35"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel: Right Drawer on Desktop, Bottom Sheet on Mobile */}
      <aside
        role="dialog"
        aria-label={t.drawer.title}
        className="relative z-50 w-full md:w-[376px] max-h-[84vh] md:max-h-none md:h-full bg-surface border-t md:border-t-0 md:border-l border-border-strong flex flex-col"
      >
        {/* Header strip */}
        <div className="px-3.5 py-2.5 bg-header-strip border-b border-border-strong flex items-center justify-between">
          <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wide text-text-primary">
            {t.drawer.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.drawer.close}
            className="p-1 bg-instrument border border-border-strong text-text-primary hover:bg-canvas"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
          {/* SECTION 1: FAULT INJECTION PANEL */}
          <div className="bg-instrument border border-border-subtle">
            <div className="px-3 py-2 bg-header-strip border-b border-border-subtle flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-text-primary">
                  {t.faults.title}
                </h3>
                <p className="text-[10px] text-text-secondary">{t.faults.subtitle}</p>
              </div>
              {faults.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAllFaults}
                  className="px-2 py-0.5 text-[10px] font-semibold bg-surface border border-border-strong text-text-primary hover:bg-canvas"
                >
                  {t.faults.clearAll}
                </button>
              )}
            </div>

            <div className="p-2.5 space-y-2">
              <p className="text-[10px] tabular-nums-mono text-text-secondary bg-surface border border-border-subtle px-2 py-1">
                t = {formatStepTime(currentStepIndex)} | {t.faults.causalityNote}
              </p>

              {FAULT_LIST.map(({ type, severity }) => {
                const activeFault = faults.find((f) => f.type === type);
                const isActive = Boolean(activeFault);
                const ledColor = !isActive
                  ? '#9AA5B1'
                  : severity === 'CRITICAL'
                    ? '#DC2626'
                    : '#CA8A04';

                const labelKey = type;
                const descKey = `${type}_desc` as
                  | 'cloud_transient_desc'
                  | 'pv_string_fault_desc'
                  | 'inverter_derating_desc'
                  | 'grid_outage_desc';

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onToggleFault(type)}
                    className={`w-full text-left p-2.5 border transition-colors ${
                      isActive
                        ? severity === 'CRITICAL'
                          ? 'bg-[#FEE2E2] border-critical'
                          : 'bg-[#FEF9C3] border-warning'
                        : 'bg-surface border-border-subtle hover:border-border-strong'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {/* Crisp 6px hardware LED */}
                        <span
                          className="w-[6px] h-[6px] rounded-full shrink-0"
                          style={{ backgroundColor: ledColor }}
                        />
                        <span className="text-xs font-semibold text-text-primary truncate">
                          {t.faults[labelKey]}
                        </span>
                      </div>
                      <span
                        className={`tabular-nums-mono text-[10px] font-semibold px-1.5 py-0.5 border shrink-0 ${
                          isActive
                            ? severity === 'CRITICAL'
                              ? 'bg-critical text-instrument border-critical'
                              : 'bg-warning text-instrument border-warning'
                            : 'bg-instrument text-text-secondary border-border-subtle'
                        }`}
                      >
                        {isActive && activeFault
                          ? `${t.faults.activeAt} ${formatStepTime(activeFault.startStep)}`
                          : t.faults.inactive}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-text-secondary leading-snug">
                      {t.faults[descKey]}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SECTION 2: SITE & ONEE MT TARIFF CONFIG */}
          <div className="bg-instrument border border-border-subtle">
            <div className="px-3 py-2 bg-header-strip border-b border-border-subtle">
              <h3 className="text-xs font-bold uppercase tracking-wide text-text-primary">
                {t.drawer.siteTariffSection}
              </h3>
            </div>

            <div className="p-3 space-y-3">
              {/* Preset Selector */}
              <div>
                <label className="block text-[11px] font-semibold text-text-primary mb-1">
                  {t.drawer.presetLabel}
                </label>
                <div className="space-y-1">
                  {PRESET_IDS.map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => onChangePreset(pid)}
                      className={`w-full text-left px-2.5 py-1.5 text-xs font-medium border ${
                        presetId === pid
                          ? 'bg-text-primary text-instrument border-text-primary'
                          : 'bg-surface text-text-primary border-border-subtle hover:border-border-strong'
                      }`}
                    >
                      {t.presets[pid]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Season Toggle */}
              <div>
                <label className="block text-[11px] font-semibold text-text-primary mb-1">
                  {t.drawer.seasonLabel}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['winter', 'summer'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onChangeSeason(s)}
                      className={`px-2 py-1.5 text-xs font-semibold border ${
                        season === s
                          ? 'bg-text-primary text-instrument border-text-primary'
                          : 'bg-surface text-text-primary border-border-subtle hover:border-border-strong'
                      }`}
                    >
                      {t.seasons[s]}
                    </button>
                  ))}
                </div>
                <p className="mt-1 text-[10px] tabular-nums-mono text-text-secondary">
                  {season === 'winter' ? t.seasons.winterWindow : t.seasons.summerWindow}
                </p>
                <p className="mt-1 text-[10px] text-text-secondary leading-snug">
                  {t.seasons.gmtNote}
                </p>
              </div>

              {/* Export Policy Toggle */}
              <div>
                <label className="block text-[11px] font-semibold text-text-primary mb-1">
                  {t.drawer.exportPolicyLabel}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['zero_export', 'law_82_21'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onChangeExportMode(mode)}
                      className={`px-2 py-1.5 text-[11px] font-semibold border leading-tight ${
                        exportMode === mode
                          ? 'bg-text-primary text-instrument border-text-primary'
                          : 'bg-surface text-text-primary border-border-subtle hover:border-border-strong'
                      }`}
                    >
                      {t.exportModes[mode]}
                    </button>
                  ))}
                </div>
                <p className="mt-1 text-[10px] text-text-secondary leading-snug">
                  {exportMode === 'zero_export'
                    ? t.exportModes.zeroExportHint
                    : t.exportModes.law8221Hint}
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 3: COLLAPSIBLE CUSTOM PLANT SIZING */}
          <div className="bg-instrument border border-border-subtle">
            <button
              type="button"
              onClick={() => setSizingExpanded((prev) => !prev)}
              className="w-full px-3 py-2 bg-header-strip border-b border-border-subtle flex items-center justify-between text-xs font-bold uppercase tracking-wide text-text-primary"
            >
              <span>{t.drawer.customSizingTitle}</span>
              {sizingExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>

            {sizingExpanded && (
              <div className="p-3 space-y-3">
                {/* PV DC Capacity */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="font-medium text-text-primary">{t.drawer.pvCapacityLabel}</span>
                    <span className="tabular-nums-mono font-semibold">{site.pvDcCapacityKwp} kWp</span>
                  </div>
                  <input
                    type="range"
                    min={200}
                    max={1000}
                    step={25}
                    value={site.pvDcCapacityKwp}
                    onChange={(e) => handlePvKwpChange(Number(e.target.value))}
                    className="scada-slider w-full"
                  />
                </div>

                {/* PV AC Inverter */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="font-medium text-text-primary">{t.drawer.pvInverterLabel}</span>
                    <span className="tabular-nums-mono font-semibold">{site.pvAcInverterKw} kW</span>
                  </div>
                  <input
                    type="range"
                    min={150}
                    max={900}
                    step={10}
                    value={site.pvAcInverterKw}
                    onChange={(e) =>
                      onChangeSite({ ...site, pvAcInverterKw: Number(e.target.value) })
                    }
                    className="scada-slider w-full"
                  />
                </div>

                {/* BESS Capacity */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="font-medium text-text-primary">{t.drawer.bessCapacityLabel}</span>
                    <span className="tabular-nums-mono font-semibold">{site.bessCapacityKwh} kWh</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={1200}
                    step={50}
                    value={site.bessCapacityKwh}
                    onChange={(e) =>
                      onChangeSite({ ...site, bessCapacityKwh: Number(e.target.value) })
                    }
                    className="scada-slider w-full"
                  />
                </div>

                {/* BESS Max Power */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="font-medium text-text-primary">{t.drawer.bessPowerLabel}</span>
                    <span className="tabular-nums-mono font-semibold">{site.bessMaxPowerKw} kW</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={500}
                    step={25}
                    value={site.bessMaxPowerKw}
                    onChange={(e) =>
                      onChangeSite({ ...site, bessMaxPowerKw: Number(e.target.value) })
                    }
                    className="scada-slider w-full"
                  />
                </div>

                {/* ONEE Subscribed Power */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1 gap-1">
                    <span className="font-medium text-text-primary">
                      {t.drawer.subscribedPowerLabel}
                    </span>
                    <span className="tabular-nums-mono font-semibold text-right">
                      {site.subscribedPowerKw} {t.kpi.subscribedEqUnit} (
                      {Math.round(site.subscribedPowerKw / site.powerFactor)} kVA @ PF{' '}
                      {site.powerFactor.toFixed(2)})
                    </span>
                  </div>
                  <input
                    type="range"
                    min={150}
                    max={700}
                    step={10}
                    value={site.subscribedPowerKw}
                    onChange={(e) =>
                      onChangeSite({ ...site, subscribedPowerKw: Number(e.target.value) })
                    }
                    className="scada-slider w-full"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onChangeSite({ ...DEFAULT_SITE_CONFIG })}
                  className="w-full py-1.5 text-xs font-semibold bg-surface border border-border-strong text-text-primary hover:bg-header-strip"
                >
                  {t.drawer.resetToPreset}
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};
