import React from 'react';
import { SiteConfig, StepTelemetry } from '../../engine/types';
import { Translations } from '../../i18n/translations';
import { BadgeTone, KpiTile } from '../scada/KpiTile';
import { SegmentedSocGauge } from '../scada/SegmentedSocGauge';
import { SingleLineDesktopSvg } from '../scada/SingleLineDesktopSvg';
import { SingleLineMobileSvg } from '../scada/SingleLineMobileSvg';

interface OperationsViewProps {
  step: StepTelemetry;
  site: SiteConfig;
  t: Translations;
}

export const OperationsView: React.FC<OperationsViewProps> = ({ step, site, t }) => {
  const isLoadShed = step.loadShedKw > 0.1;

  // PV badge
  let pvBadge = t.badges.idle;
  let pvTone: BadgeTone = 'neutral';
  if (step.pvCurtailedKw > 0.1) {
    pvBadge = t.badges.curtailed;
    pvTone = 'curtailment';
  } else if (step.pvUsedKw >= 0.1) {
    pvBadge = 'GEN';
    pvTone = 'pv';
  }

  // BESS badge
  let bessBadge = t.badges.idle;
  let bessTone: BadgeTone = 'neutral';
  if (step.bessMode === 'CHARGE') {
    bessBadge = t.badges.charge;
    bessTone = 'bess';
  } else if (step.bessMode === 'DISCHARGE') {
    bessBadge = t.badges.discharge;
    bessTone = 'bess';
  }

  // Grid badge
  let gridBadge = t.badges.idle;
  let gridTone: BadgeTone = 'neutral';
  if (step.isIslanded) {
    gridBadge = t.badges.islanded;
    gridTone = 'critical';
  } else if (step.gridMode === 'IMPORT') {
    gridBadge = t.badges.import;
    gridTone = step.isOvershoot ? 'critical' : 'grid';
  } else if (step.gridMode === 'EXPORT') {
    gridBadge = t.badges.export;
    gridTone = 'ok';
  }

  const subscribedRatioPct =
    site.subscribedPowerKw > 0
      ? Math.min(125, (step.gridImportKw / site.subscribedPowerKw) * 100)
      : 0;
  const subscribedBarWidthPct = Math.min(100, subscribedRatioPct);

  const prDisplay =
    step.cumulativePrPct !== null ? `${step.cumulativePrPct.toFixed(1)}%` : '--';

  return (
    <div className="space-y-3">
      {/* Top Row: 4 High-Hierarchy ISA-101 KPI Tiles (2x2 mobile, 4x1 desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {/* 1. Factory Load */}
        <KpiTile
          title={t.kpi.factoryLoad}
          accentColor={isLoadShed ? '#DC2626' : '#14191F'}
          value={step.loadServedKw.toFixed(1)}
          unit="kW"
          badgeText={isLoadShed ? t.badges.shedding : t.badges.normal}
          badgeTone={isLoadShed ? 'critical' : 'ok'}
        >
          <div className="space-y-0.5 sm:space-y-1 text-[10.5px] sm:text-[11px] tabular-nums-mono text-text-secondary border-t border-border-subtle pt-1.5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-1">
              <span className="flex items-center justify-between sm:inline whitespace-nowrap">
                <span>Dem: </span>
                <strong className="text-text-primary">{step.loadDemandKw.toFixed(1)} kW</strong>
              </span>
              <span
                className={`flex items-center justify-between sm:inline whitespace-nowrap ${
                  isLoadShed ? 'text-critical font-semibold' : ''
                }`}
              >
                <span>{t.kpi.loadShed}: </span>
                <span>{step.loadShedKw.toFixed(1)} kW</span>
              </span>
            </div>
            <div className="flex items-center justify-between gap-1 whitespace-nowrap">
              <span>{(step.loadServedKw / site.powerFactor).toFixed(0)} kVA</span>
              <span>PF {site.powerFactor.toFixed(2)}</span>
            </div>
          </div>
        </KpiTile>

        {/* 2. Solar PV */}
        <KpiTile
          title={t.kpi.solarPv}
          accentColor="#D97706"
          value={step.pvUsedKw.toFixed(1)}
          unit="kW"
          badgeText={pvBadge}
          badgeTone={pvTone}
        >
          <div className="space-y-0.5 sm:space-y-1 text-[10.5px] sm:text-[11px] tabular-nums-mono text-text-secondary border-t border-border-subtle pt-1.5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-1">
              <span
                className={`flex items-center justify-between sm:inline whitespace-nowrap ${
                  step.pvCurtailedKw > 0.1 ? 'text-curtailment font-semibold' : ''
                }`}
              >
                <span>{t.kpi.pvCurtailed}: </span>
                <span>{step.pvCurtailedKw.toFixed(1)} kW</span>
              </span>
              <span className="flex items-center justify-between sm:inline whitespace-nowrap">
                <span>{t.kpi.perfRatio}: </span>
                <strong className="text-text-primary">{prDisplay}</strong>
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-1">
              <span className="flex items-center justify-between sm:inline whitespace-nowrap">
                <span>G: </span>
                <span>{step.effectiveIrradianceWm2.toFixed(0)} W/m²</span>
              </span>
              <span className="flex items-center justify-between sm:inline whitespace-nowrap">
                <span>{t.kpi.cellTemp}: </span>
                <span>{step.cellTempC.toFixed(1)} °C</span>
              </span>
            </div>
          </div>
        </KpiTile>

        {/* 3. BESS Storage */}
        <KpiTile
          title={t.kpi.bess}
          accentColor="#0F766E"
          value={`${step.bessNetKw > 0.05 ? '+' : ''}${step.bessNetKw.toFixed(1)}`}
          unit="kW"
          badgeText={bessBadge}
          badgeTone={bessTone}
        >
          <div className="space-y-1.5 border-t border-border-subtle pt-1.5">
            <SegmentedSocGauge socPct={step.socEndPct} socMinPct={site.socMinPct} />
            <div className="flex items-center justify-between text-[10.5px] sm:text-[11px] tabular-nums-mono text-text-secondary whitespace-nowrap">
              <span>
                {t.kpi.efc}: <strong className="text-text-primary">{step.cumulativeEfc.toFixed(2)}</strong>
              </span>
              <span>{site.bessCapacityKwh} kWh</span>
            </div>
          </div>
        </KpiTile>

        {/* 4. ONEE MT Grid */}
        <KpiTile
          title={t.kpi.oneeGrid}
          titleSuffix={
            <span className="hidden sm:inline font-mono text-[10px] font-medium text-text-secondary">
              (22 kV)
            </span>
          }
          accentColor={step.isIslanded || step.isOvershoot ? '#DC2626' : '#1D4ED8'}
          value={`${step.gridNetKw > 0.05 ? '+' : ''}${step.gridNetKw.toFixed(1)}`}
          unit="kW"
          badgeText={gridBadge}
          badgeTone={gridTone}
        >
          <div className="space-y-1.5 border-t border-border-subtle pt-1.5">
            {/* Subscribed threshold bar */}
            <div>
              <div className="flex items-center justify-between text-[10px] tabular-nums-mono mb-0.5 whitespace-nowrap">
                <span className="text-text-secondary">
                  {t.kpi.subscribedLimit}: {site.subscribedPowerKw} kW
                </span>
                <span
                  className={
                    step.isOvershoot ? 'text-critical font-semibold' : 'text-text-primary font-medium'
                  }
                >
                  {step.isOvershoot ? t.kpi.overshoot : `${Math.round(subscribedRatioPct)}%`}
                </span>
              </div>
              <div className="w-full h-2 bg-canvas border border-border-strong overflow-hidden">
                <div
                  className="h-full"
                  style={{
                    width: `${subscribedBarWidthPct}%`,
                    backgroundColor: step.isOvershoot
                      ? '#DC2626'
                      : subscribedRatioPct > 88
                        ? '#CA8A04'
                        : '#1D4ED8',
                  }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-[10.5px] sm:text-[11px] tabular-nums-mono text-text-secondary whitespace-nowrap">
              <span>
                {step.tariffPeriod}:{' '}
                <strong className="text-text-primary">
                  {step.importRateMadPerKwh.toFixed(4)}
                </strong>{' '}
                MAD
              </span>
              <span>{(Math.abs(step.gridNetKw) / site.powerFactor).toFixed(0)} kVA</span>
            </div>
          </div>
        </KpiTile>
      </div>

      {/* Main Canvas: Full-Width IEC 60617 Single-Line Diagram */}
      <section className="bg-surface border border-border-subtle">
        <div className="px-3 py-2 bg-header-strip border-b border-border-subtle flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xs sm:text-sm font-bold text-text-primary">
              {t.scada.diagramTitle}
            </h1>
            <p className="text-[11px] text-text-secondary">{t.scada.diagramSubtitle}</p>
          </div>
          <div className="flex items-center gap-3 text-[11px] tabular-nums-mono text-text-secondary">
            <span>
              CB-01:{' '}
              <strong className={step.isIslanded ? 'text-critical' : 'text-ok'}>
                {step.isIslanded ? t.badges.open : t.badges.closed}
              </strong>
            </span>
            <span>|</span>
            <span>
              CB-04:{' '}
              <strong className={isLoadShed ? 'text-critical' : 'text-ok'}>
                {isLoadShed ? t.badges.shedding : t.badges.closed}
              </strong>
            </span>
          </div>
        </div>

        <div className="p-2 sm:p-3 bg-instrument">
          <div className="hidden md:block">
            <SingleLineDesktopSvg step={step} site={site} t={t} />
          </div>
          <div className="block md:hidden">
            <SingleLineMobileSvg step={step} site={site} t={t} />
          </div>
        </div>
      </section>
    </div>
  );
};
