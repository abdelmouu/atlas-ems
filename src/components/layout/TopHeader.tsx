import React from 'react';
import { BookOpen, Compass, SlidersHorizontal } from 'lucide-react';
import { PresetId } from '../../engine/types';
import { Language, Translations } from '../../i18n/translations';
import { AtlasLogo } from '../common/AtlasLogo';

export type ViewTab = 'operations' | 'curves' | 'comparison' | 'alarms';

interface TopHeaderProps {
  activeTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  presetId: PresetId;
  isIslanded: boolean;
  unackedAlarmCount: number;
  activeFaultCount: number;
  hasCriticalFault: boolean;
  lang: Language;
  onSetLang: (lang: Language) => void;
  onOpenGuide: () => void;
  onOpenSpecs: () => void;
  onToggleDrawer: () => void;
  isDrawerOpen: boolean;
  t: Translations;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeTab,
  onSelectTab,
  presetId,
  isIslanded,
  unackedAlarmCount,
  activeFaultCount,
  hasCriticalFault,
  lang,
  onSetLang,
  onOpenGuide,
  onOpenSpecs,
  onToggleDrawer,
  isDrawerOpen,
  t,
}) => {
  const navItems: Array<{ id: ViewTab; label: string; shortLabel: string; badge?: number }> = [
    { id: 'operations', label: t.tabs.operations, shortLabel: t.tabsShort.operations },
    { id: 'curves', label: t.tabs.curves, shortLabel: t.tabsShort.curves },
    { id: 'comparison', label: t.tabs.comparison, shortLabel: t.tabsShort.comparison },
    {
      id: 'alarms',
      label: t.tabs.alarms,
      shortLabel: t.tabsShort.alarms,
      badge: unackedAlarmCount,
    },
  ];

  const faultLedColor =
    activeFaultCount === 0 ? '#9AA5B1' : hasCriticalFault ? '#DC2626' : '#CA8A04';

  return (
    <>
      <header className="bg-surface border-b border-border-strong sticky top-0 z-20">
        <div className="max-w-[1480px] mx-auto px-2.5 sm:px-3 py-2 flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Left: Geometric A-Busbar logo + site + grid status pill */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <AtlasLogo size={24} />
              <span className="font-bold text-sm sm:text-base tracking-tight text-text-primary">
                {t.appName}
              </span>
            </div>

            <span className="hidden xl:inline text-border-strong">|</span>
            <span className="hidden xl:inline text-xs font-medium text-text-secondary truncate max-w-[210px]">
              {t.presets[presetId]}
            </span>

            <span
              className={`tabular-nums-mono text-[9.5px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 border tracking-wide shrink-0 whitespace-nowrap ${
                isIslanded
                  ? 'bg-[#FEE2E2] text-critical border-critical'
                  : 'bg-[#DCFCE7] text-ok border-ok'
              }`}
            >
              {isIslanded ? (
                t.gridStatusIslanded
              ) : (
                <>
                  <span className="sm:hidden">{t.gridStatusSimMobile}</span>
                  <span className="hidden sm:inline">{t.gridStatusSimDesktop}</span>
                </>
              )}
            </span>
          </div>

          {/* Center: Desktop 4-View ISA-101 Navigation Tabs */}
          <nav
            aria-label="Primary SCADA views"
            className="hidden md:flex items-center border border-border-strong bg-canvas p-0.5"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  data-tab={item.id}
                  className={`px-3 py-1 text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    isActive
                      ? 'bg-instrument text-text-primary border border-border-strong'
                      : 'text-text-secondary border border-transparent hover:text-text-primary'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="tabular-nums-mono text-[10px] font-semibold px-1.5 py-0.5 bg-critical text-instrument leading-none">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: EN|FR Toggle + Guide + Specs + Controls/Faults Drawer Toggle */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <div
              className="flex items-center border border-border-strong bg-instrument"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => onSetLang('en')}
                className={`px-1.5 sm:px-2 py-1 text-[10.5px] sm:text-[11px] font-semibold tabular-nums-mono ${
                  lang === 'en'
                    ? 'bg-text-primary text-instrument'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onSetLang('fr')}
                className={`px-1.5 sm:px-2 py-1 text-[10.5px] sm:text-[11px] font-semibold tabular-nums-mono ${
                  lang === 'fr'
                    ? 'bg-text-primary text-instrument'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                FR
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenGuide}
              aria-label={t.header.guide}
              className="p-1 sm:px-2 sm:py-1 text-xs font-semibold bg-instrument border border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-strong hover:bg-header-strip flex items-center gap-1"
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{t.header.guide}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSpecs}
              aria-label={t.header.specs}
              className="p-1 sm:px-2.5 sm:py-1 text-xs font-semibold bg-instrument border border-border-strong text-text-primary hover:bg-header-strip flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.header.specs}</span>
            </button>

            <button
              type="button"
              onClick={onToggleDrawer}
              aria-expanded={isDrawerOpen}
              aria-label={t.header.controls}
              className={`px-1.5 py-1 sm:px-2.5 text-xs font-semibold border flex items-center gap-1 sm:gap-1.5 ${
                isDrawerOpen
                  ? 'bg-text-primary text-instrument border-text-primary'
                  : 'bg-instrument text-text-primary border-border-strong hover:bg-header-strip'
              }`}
            >
              <span
                className="w-[6px] h-[6px] rounded-full shrink-0"
                style={{ backgroundColor: faultLedColor }}
              />
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.header.controls}</span>
              {activeFaultCount > 0 && (
                <span
                  className={`tabular-nums-mono text-[10px] font-semibold px-1 leading-tight ${
                    hasCriticalFault ? 'bg-critical text-instrument' : 'bg-warning text-instrument'
                  }`}
                >
                  {activeFaultCount}
                </span>
              )}
            </button>
          </div>
        </div>
        {/* Mobile Compact 4-Tab Bar (< 768px) inside sticky header */}
        <nav
          aria-label="Mobile SCADA views"
          className="md:hidden border-t border-border-subtle bg-canvas grid grid-cols-4"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                data-tab-mobile={item.id}
                className={`py-2 px-1 text-[11px] font-semibold flex items-center justify-center gap-1 border-r last:border-r-0 border-border-subtle ${
                  isActive
                    ? 'bg-instrument text-text-primary border-b-2 border-b-text-primary'
                    : 'text-text-secondary'
                }`}
              >
                <span className="truncate">{item.shortLabel}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="tabular-nums-mono text-[9px] font-semibold px-1 py-0.5 bg-critical text-instrument leading-none">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>
    </>
  );
};
