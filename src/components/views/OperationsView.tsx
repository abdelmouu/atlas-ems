import React from 'react';
import { SiteConfig, StepTelemetry } from '../../engine/types';
import { Language, Translations } from '../../i18n/translations';
import { BadgeTone, KpiTile } from '../scada/KpiTile';
import { SegmentedSocGauge } from '../scada/SegmentedSocGauge';
import { SingleLineDesktopSvg } from '../scada/SingleLineDesktopSvg';
import { SingleLineMobileSvg } from '../scada/SingleLineMobileSvg';

interface OperationsViewProps {
  step: StepTelemetry;
  site: SiteConfig;
  lang: Language;
  t: Translations;
}

function formatDispatchTrace(step: StepTelemetry, site: SiteConfig, lang: Language): {
  summary: string;
  accentColor: string;
} {
  const pv = step.pvAvailableKw.toFixed(1);
  const pvUsed = step.pvUsedKw.toFixed(1);
  const load = step.loadDemandKw.toFixed(1);
  const served = step.loadServedKw.toFixed(1);
  const shed = step.loadShedKw.toFixed(1);
  const curt = step.pvCurtailedKw.toFixed(1);
  const chg = step.bessChargeKw.toFixed(1);
  const dis = step.bessDischargeKw.toFixed(1);
  const gridImp = step.gridImportKw.toFixed(1);
  const gridExp = step.gridExportKw.toFixed(1);
  const soc = step.socEndPct.toFixed(1);
  const surplus = Math.max(0, step.pvAvailableKw - step.loadDemandKw).toFixed(1);
  const deficit = Math.max(0, step.loadDemandKw - step.pvAvailableKw).toFixed(1);

  const isFr = lang === 'fr';

  switch (step.dispatchReasonCode) {
    case 'ISLANDED_PV_ANTI_ISLANDING_TRIP':
      return {
        accentColor: '#DC2626',
        summary: isFr
          ? `CB-01 OUVERT (Îlotage sans BESS formateur) -> Anti-îlotage CB-02 OUVERT (PV ${pv} kW coupé) -> Délestage intégral ${shed} kW`
          : `CB-01 OPEN (Islanded without grid-forming BESS) -> Anti-islanding CB-02 OPEN (PV ${pv} kW tripped) -> Full load shed ${shed} kW`,
      };
    case 'ISLANDED_LOAD_SHED_SOC':
      return {
        accentColor: '#DC2626',
        summary: isFr
          ? `Îlotage | PV ${pvUsed} kW + BESS +${dis} kW (plancher SoC ${site.socMinPct}%) -> Charge desservie ${served} kW, délestage ${shed} kW`
          : `Islanded | PV ${pvUsed} kW + BESS +${dis} kW (${site.socMinPct}% SoC floor) -> Load served ${served} kW, shedding ${shed} kW`,
      };
    case 'ISLANDED_LOAD_SHED_PCS':
      return {
        accentColor: '#DC2626',
        summary: isFr
          ? `Îlotage | Déficit ${deficit} kW > limite PCS ${site.bessMaxPowerKw} kW -> BESS +${dis} kW (SoC ${soc}%), délestage ${shed} kW`
          : `Islanded | Deficit ${deficit} kW > PCS limit ${site.bessMaxPowerKw} kW -> BESS +${dis} kW (SoC ${soc}%), shedding ${shed} kW`,
      };
    case 'ISLANDED_BESS_BACKUP':
      return {
        accentColor: '#DC2626',
        summary: isFr
          ? `Îlotage | PCS formateur maintient le bus : PV ${pvUsed} kW + BESS +${dis} kW (SoC ${soc}%) -> Charge ${served} kW | Réseau 0.0 kW`
          : `Islanded | Grid-forming PCS holds bus: PV ${pvUsed} kW + BESS +${dis} kW (SoC ${soc}%) -> Load ${served} kW | Grid 0.0 kW`,
      };
    case 'ISLANDED_PV_CURTAILMENT':
      return {
        accentColor: '#7E22CE',
        summary: isFr
          ? `Îlotage | Excédent PV +${surplus} kW -> BESS absorbe -${chg} kW (SoC ${soc}%), écrêtage ${curt} kW | Réseau 0.0 kW`
          : `Islanded | PV surplus +${surplus} kW -> BESS absorbs -${chg} kW (SoC ${soc}%), curtailing ${curt} kW | Grid 0.0 kW`,
      };
    case 'ISLANDED_PV_SURPLUS_CHARGE':
      return {
        accentColor: '#0F766E',
        summary: isFr
          ? `Îlotage | PV ${pv} kW - Charge ${load} kW = +${surplus} kW -> BESS absorbe -${chg} kW (SoC ${soc}%) | Réseau 0.0 kW`
          : `Islanded | PV ${pv} kW - Load ${load} kW = +${surplus} kW -> BESS absorbs -${chg} kW (SoC ${soc}%) | Grid 0.0 kW`,
      };
    case 'PV_SURPLUS_CHARGE':
      return {
        accentColor: '#0F766E',
        summary: isFr
          ? `PV ${pv} kW - Charge ${load} kW = +${surplus} kW excédent -> BESS absorbe -${chg} kW (SoC ${soc}% < plafond ${site.socMaxPct}%) -> Réseau 0.0 kW`
          : `PV ${pv} kW - Load ${load} kW = +${surplus} kW surplus -> BESS absorbs -${chg} kW (SoC ${soc}% < ${site.socMaxPct}% cap) -> Grid 0.0 kW`,
      };
    case 'PV_SURPLUS_EXPORT':
      return {
        accentColor: '#15803D',
        summary: isFr
          ? `PV ${pv} kW - Charge ${load} kW = +${surplus} kW -> BESS -${chg} kW (SoC ${soc}%), injection Loi 82-21 -${gridExp} kW`
          : `PV ${pv} kW - Load ${load} kW = +${surplus} kW -> BESS -${chg} kW (SoC ${soc}%), Law 82-21 export -${gridExp} kW`,
      };
    case 'PV_SURPLUS_CURTAIL':
      return {
        accentColor: '#7E22CE',
        summary: isFr
          ? `PV ${pv} kW - Charge ${load} kW = +${surplus} kW -> BESS -${chg} kW (SoC ${soc}%), export ${gridExp} kW, écrêtage ${curt} kW`
          : `PV ${pv} kW - Load ${load} kW = +${surplus} kW -> BESS -${chg} kW (SoC ${soc}%), export ${gridExp} kW, curtailed ${curt} kW`,
      };
    case 'PEAK_SHAVING_DISCHARGE':
      return {
        accentColor: '#1D4ED8',
        summary: isFr
          ? `Écrêtage pointe | Déficit ${deficit} kW > ${site.subscribedPowerKw} kW éq. -> BESS décharge +${dis} kW (SoC ${soc}%) -> Réseau plafonné ${gridImp} kW`
          : `Peak Shaving | Net load ${deficit} kW > ${site.subscribedPowerKw} kW eq. -> BESS discharges +${dis} kW (SoC ${soc}%) -> Grid capped ${gridImp} kW`,
      };
    case 'PEAK_SHAVING_HC_PRECHARGE':
      return {
        accentColor: '#0F766E',
        summary: isFr
          ? `Précharge HC (réserve écrêtage) | BESS charge -${chg} kW (SoC ${soc}%) dans la marge souscrite -> Réseau +${gridImp} kW`
          : `HC Reserve Pre-Charge | BESS charges -${chg} kW (SoC ${soc}%) within subscribed headroom -> Grid +${gridImp} kW`,
      };
    case 'ARBITRAGE_HC_PRECHARGE':
      return {
        accentColor: '#0F766E',
        summary: isFr
          ? `Arbitrage HC (${step.importRateMadPerKwh.toFixed(4)} MAD) | Précharge BESS -${chg} kW (SoC ${soc}%) avec marge solaire -> Réseau +${gridImp} kW`
          : `TOU HC Pre-Charge (${step.importRateMadPerKwh.toFixed(4)} MAD) | BESS charges -${chg} kW (SoC ${soc}%) with solar headroom -> Grid +${gridImp} kW`,
      };
    case 'ARBITRAGE_HPT_DISCHARGE':
      return {
        accentColor: '#D97706',
        summary: isFr
          ? `Arbitrage HPT (${step.importRateMadPerKwh.toFixed(4)} MAD) | Décharge prioritaire BESS +${dis} kW (SoC ${soc}%) -> Réseau +${gridImp} kW`
          : `TOU HPT Discharge (${step.importRateMadPerKwh.toFixed(4)} MAD) | BESS covers deficit +${dis} kW (SoC ${soc}%) -> Grid +${gridImp} kW`,
      };
    case 'SELF_CONSUMPTION_DISCHARGE':
      return {
        accentColor: '#0F766E',
        summary: isFr
          ? `Autoconsommation | Déficit ${deficit} kW -> BESS décharge +${dis} kW (SoC ${soc}%) -> Réseau +${gridImp} kW`
          : `Self-Consumption | Deficit ${deficit} kW -> BESS discharges +${dis} kW (SoC ${soc}%) -> Grid +${gridImp} kW`,
      };
    default:
      return {
        accentColor: step.isOvershoot ? '#DC2626' : '#1D4ED8',
        summary: isFr
          ? `Tarif ${step.tariffPeriod} | Charge ${load} kW - PV ${pvUsed} kW -> BESS veille (SoC ${soc}%) -> Soutirage réseau +${gridImp} kW`
          : `${step.tariffPeriod} window | Load ${load} kW - PV ${pvUsed} kW -> BESS idle (SoC ${soc}%) -> Grid import +${gridImp} kW`,
      };
  }
}

export const OperationsView: React.FC<OperationsViewProps> = ({ step, site, lang, t }) => {
  const isLoadShed = step.loadShedKw > 0.1;
  const isBessDisconnected = site.bessCapacityKwh <= 0 || site.bessMaxPowerKw <= 0;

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
  const subscribedKva = Math.round(site.subscribedPowerKw / site.powerFactor);

  const prDisplay =
    step.cumulativePrPct !== null ? `${step.cumulativePrPct.toFixed(1)}%` : '--';

  const dispatchTrace = formatDispatchTrace(step, site, lang);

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
            {/* Subscribed threshold bar (active-equivalent kW + kVA) */}
            <div>
              <div className="flex items-center justify-between text-[10px] tabular-nums-mono mb-0.5 whitespace-nowrap gap-1">
                <span className="text-text-secondary truncate">
                  {t.kpi.subscribedLimit}: {site.subscribedPowerKw} {t.kpi.subscribedEqUnit}
                  <span className="hidden xl:inline"> ({subscribedKva} kVA)</span>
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
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-1 text-[10.5px] sm:text-[11px] tabular-nums-mono text-text-secondary whitespace-nowrap">
              <span className="flex items-center justify-between sm:inline">
                <span>{step.tariffPeriod}: </span>
                <span>
                  <strong className="text-text-primary">
                    {step.importRateMadPerKwh.toFixed(4)}
                  </strong>{' '}
                  MAD
                </span>
              </span>
              <span className="flex items-center justify-between sm:inline">
                <span className="sm:hidden">kVA: </span>
                <span>
                  {(Math.abs(step.gridNetKw) / site.powerFactor).toFixed(0)}/{subscribedKva} kVA
                </span>
              </span>
            </div>
          </div>
        </KpiTile>
      </div>

      {/* Main Canvas: Full-Width Simplified Single-Line Diagram (IEC-inspired) */}
      <section className="bg-surface border border-border-subtle">
        <div className="px-3 py-2 bg-header-strip border-b border-border-subtle flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xs sm:text-sm font-bold text-text-primary">
              {t.scada.diagramTitle}
            </h1>
            <p className="text-[11px] text-text-secondary">{t.scada.diagramSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] sm:text-[11px] tabular-nums-mono text-text-secondary">
            <span>
              CB-01:{' '}
              <strong className={step.isIslanded ? 'text-critical' : 'text-ok'}>
                {step.isIslanded ? t.badges.open : t.badges.closed}
              </strong>
            </span>
            <span className="text-border-strong">|</span>
            <span>
              CB-02:{' '}
              <strong className={step.isPvAntiIslandingTrip ? 'text-critical' : 'text-ok'}>
                {step.isPvAntiIslandingTrip ? t.badges.open : t.badges.closed}
              </strong>
            </span>
            <span className="text-border-strong">|</span>
            <span>
              CB-03:{' '}
              <strong className={isBessDisconnected ? 'text-critical' : 'text-ok'}>
                {isBessDisconnected ? t.badges.open : t.badges.closed}
              </strong>
            </span>
            <span className="text-border-strong">|</span>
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

      {/* Explainable EMS Dispatch Decision Trace Strip */}
      <section
        aria-label="EMS Dispatch Trace"
        data-dispatch-trace="true"
        className="bg-surface border border-border-subtle px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums-mono"
        style={{ borderLeftWidth: '3px', borderLeftColor: dispatchTrace.accentColor }}
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
          <span className="font-bold text-text-primary shrink-0">
            {t.scada.dispatchTraceLabel} · {step.timeLabel}
          </span>
          <span className="text-border-strong hidden sm:inline">|</span>
          <span className="text-text-primary break-words">{dispatchTrace.summary}</span>
        </div>
        <span className="text-[10.5px] font-semibold text-ok shrink-0 whitespace-nowrap">
          {t.scada.balanceOk} ({Math.abs(step.balanceResidualKw).toExponential(0)} kW)
        </span>
      </section>
    </div>
  );
};
