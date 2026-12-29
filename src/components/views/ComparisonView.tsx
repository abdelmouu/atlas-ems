import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ThreeScenarioComparison } from '../../engine/types';
import { Translations } from '../../i18n/translations';

interface ComparisonViewProps {
  comparison: ThreeScenarioComparison;
  t: Translations;
}

interface LedgerRow {
  id: string;
  label: string;
  gridVal: string;
  pvVal: string;
  emsVal: string;
  deltaVal: string;
  deltaTone?: 'ok' | 'critical' | 'neutral';
  highlight?: boolean;
  separateRow?: boolean;
}

function fmt(n: number, decimals = 1): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ comparison, t }) => {
  const g = comparison.gridOnly.summary;
  const p = comparison.pvOnly.summary;
  const e = comparison.atlasEms.summary;

  const rawSavingsMad = g.dailyEnergyCostMad - e.dailyEnergyCostMad;
  const adjSavingsMad = g.socAdjustedNetDailyCostMad - e.socAdjustedNetDailyCostMad;
  const peakReductionKw = g.peakGridImportKw - e.peakGridImportKw;
  const penaltySavingsMad =
    g.triggeredMonthlyOvershootPenaltyMad - e.triggeredMonthlyOvershootPenaltyMad;

  const rows: LedgerRow[] = [
    {
      id: 'raw-bill',
      label: t.comparison.rows.dailyEnergyCost,
      gridVal: `${fmt(g.dailyEnergyCostMad, 2)} MAD`,
      pvVal: `${fmt(p.dailyEnergyCostMad, 2)} MAD`,
      emsVal: `${fmt(e.dailyEnergyCostMad, 2)} MAD`,
      deltaVal: `${rawSavingsMad >= 0 ? '-' : '+'}${fmt(Math.abs(rawSavingsMad), 2)} MAD`,
      deltaTone: rawSavingsMad >= 0 ? 'ok' : 'critical',
    },
    {
      id: 'final-soc',
      label: t.comparison.rows.finalSoc,
      gridVal: '--',
      pvVal: '--',
      emsVal: `${fmt(e.finalSocPct, 1)}%`,
      deltaVal: `${e.storedEnergyDeltaKwh >= 0 ? '+' : ''}${fmt(e.storedEnergyDeltaKwh, 1)} kWh`,
      deltaTone: 'neutral',
    },
    {
      id: 'soc-valuation',
      label: t.comparison.rows.storedEnergyValuation,
      gridVal: '0.00 MAD',
      pvVal: '0.00 MAD',
      emsVal: `${e.storedEnergyValuationMad >= 0 ? '+' : ''}${fmt(e.storedEnergyValuationMad, 2)} MAD`,
      deltaVal: `${e.storedEnergyValuationMad >= 0 ? '+' : ''}${fmt(e.storedEnergyValuationMad, 2)} MAD`,
      deltaTone: 'neutral',
    },
    {
      id: 'soc-adj-cost',
      label: t.comparison.rows.socAdjustedCost,
      gridVal: `${fmt(g.socAdjustedNetDailyCostMad, 2)} MAD`,
      pvVal: `${fmt(p.socAdjustedNetDailyCostMad, 2)} MAD`,
      emsVal: `${fmt(e.socAdjustedNetDailyCostMad, 2)} MAD`,
      deltaVal: `${adjSavingsMad >= 0 ? '-' : '+'}${fmt(Math.abs(adjSavingsMad), 2)} MAD (${g.socAdjustedNetDailyCostMad > 0 ? fmt((adjSavingsMad / g.socAdjustedNetDailyCostMad) * 100, 1) : '0.0'}%)`,
      deltaTone: adjSavingsMad >= 0 ? 'ok' : 'critical',
      highlight: true,
    },
    {
      id: 'peak-import',
      label: t.comparison.rows.peakGridImport,
      gridVal: `${fmt(g.peakGridImportKw, 1)} kW`,
      pvVal: `${fmt(p.peakGridImportKw, 1)} kW`,
      emsVal: `${fmt(e.peakGridImportKw, 1)} kW`,
      deltaVal: `${peakReductionKw >= 0 ? '-' : '+'}${fmt(Math.abs(peakReductionKw), 1)} kW`,
      deltaTone: peakReductionKw > 0 ? 'ok' : 'neutral',
    },
    {
      id: 'monthly-penalty',
      label: t.comparison.rows.monthlyOvershootPenalty,
      gridVal: `${fmt(g.triggeredMonthlyOvershootPenaltyMad, 2)} MAD/mo`,
      pvVal: `${fmt(p.triggeredMonthlyOvershootPenaltyMad, 2)} MAD/mo`,
      emsVal: `${fmt(e.triggeredMonthlyOvershootPenaltyMad, 2)} MAD/mo`,
      deltaVal: `${penaltySavingsMad >= 0 ? '-' : '+'}${fmt(Math.abs(penaltySavingsMad), 2)} MAD/mo`,
      deltaTone:
        e.triggeredMonthlyOvershootPenaltyMad === 0 && g.triggeredMonthlyOvershootPenaltyMad > 0
          ? 'ok'
          : e.triggeredMonthlyOvershootPenaltyMad > 0
            ? 'critical'
            : 'neutral',
      separateRow: true,
    },
    {
      id: 'self-consumption',
      label: t.comparison.rows.selfConsumption,
      gridVal: '--',
      pvVal: `${fmt(p.selfConsumptionRatePct, 1)}%`,
      emsVal: `${fmt(e.selfConsumptionRatePct, 1)}%`,
      deltaVal: `${e.selfConsumptionRatePct - p.selfConsumptionRatePct >= 0 ? '+' : ''}${fmt(e.selfConsumptionRatePct - p.selfConsumptionRatePct, 1)} pts vs PV`,
      deltaTone: 'neutral',
    },
    {
      id: 'autoproduction',
      label: t.comparison.rows.autoproduction,
      gridVal: '0.0%',
      pvVal: `${fmt(p.autoproductionRatePct, 1)}%`,
      emsVal: `${fmt(e.autoproductionRatePct, 1)}%`,
      deltaVal: `+${fmt(e.autoproductionRatePct, 1)}%`,
      deltaTone: 'ok',
    },
    {
      id: 'curtailed',
      label: t.comparison.rows.curtailedEnergy,
      gridVal: '0.0 kWh',
      pvVal: `${fmt(p.totalPvCurtailedKwh, 1)} kWh`,
      emsVal: `${fmt(e.totalPvCurtailedKwh, 1)} kWh`,
      deltaVal: `${fmt(e.totalPvCurtailedKwh - p.totalPvCurtailedKwh, 1)} kWh vs PV`,
      deltaTone: 'neutral',
    },
    {
      id: 'bess-efc',
      label: t.comparison.rows.bessEfc,
      gridVal: '0.00',
      pvVal: '0.00',
      emsVal: `${fmt(e.bessEfc, 2)}`,
      deltaVal: '--',
      deltaTone: 'neutral',
    },
    {
      id: 'co2-avoided',
      label: t.comparison.rows.co2Avoided,
      gridVal: '0.0 kg',
      pvVal: `${fmt(p.co2AvoidedKg, 1)} kg`,
      emsVal: `${fmt(e.co2AvoidedKg, 1)} kg`,
      deltaVal: `+${fmt(e.co2AvoidedKg, 1)} kg`,
      deltaTone: 'ok',
    },
  ];

  const barChartData = useMemo(
    () => [
      {
        scenario: t.comparison.gridOnly,
        hc: Number(g.costBreakdown.hcImportCostMad.toFixed(2)),
        hp: Number(g.costBreakdown.hpImportCostMad.toFixed(2)),
        hpt: Number(g.costBreakdown.hptImportCostMad.toFixed(2)),
        exportCredit: Number(g.costBreakdown.exportCreditMad.toFixed(2)),
      },
      {
        scenario: t.comparison.pvOnly,
        hc: Number(p.costBreakdown.hcImportCostMad.toFixed(2)),
        hp: Number(p.costBreakdown.hpImportCostMad.toFixed(2)),
        hpt: Number(p.costBreakdown.hptImportCostMad.toFixed(2)),
        exportCredit: Number(p.costBreakdown.exportCreditMad.toFixed(2)),
      },
      {
        scenario: t.comparison.atlasEms,
        hc: Number(e.costBreakdown.hcImportCostMad.toFixed(2)),
        hp: Number(e.costBreakdown.hpImportCostMad.toFixed(2)),
        hpt: Number(e.costBreakdown.hptImportCostMad.toFixed(2)),
        exportCredit: Number(e.costBreakdown.exportCreditMad.toFixed(2)),
      },
    ],
    [g, p, e, t]
  );

  return (
    <div className="space-y-3">
      {/* 3-Column Engineering Ledger */}
      <section className="bg-surface border border-border-subtle">
        <div className="px-3 py-2 bg-header-strip border-b border-border-subtle">
          <h2 className="text-xs sm:text-sm font-bold text-text-primary">{t.comparison.title}</h2>
          <p className="text-[11px] text-text-secondary">{t.comparison.subtitle}</p>
        </div>

        <div className="overflow-x-auto bg-instrument">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface border-b border-border-strong text-[11px] uppercase tracking-wider text-text-secondary">
                <th className="py-2 px-3 font-semibold">{t.comparison.metricColumn}</th>
                <th className="py-2 px-3 font-semibold text-right">{t.comparison.gridOnly}</th>
                <th className="py-2 px-3 font-semibold text-right">{t.comparison.pvOnly}</th>
                <th className="py-2 px-3 font-semibold text-right bg-[#CCFBF1]/45 text-text-primary">
                  {t.comparison.atlasEms}
                </th>
                <th className="py-2 px-3 font-semibold text-right">{t.comparison.deltaVsGrid}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {rows.map((row) => {
                const deltaColor =
                  row.deltaTone === 'ok'
                    ? 'text-ok font-semibold'
                    : row.deltaTone === 'critical'
                      ? 'text-critical font-semibold'
                      : 'text-text-secondary';

                return (
                  <tr
                    key={row.id}
                    className={
                      row.separateRow
                        ? 'bg-[#FEF9C3]/55 border-t-2 border-b-2 border-border-strong'
                        : row.highlight
                          ? 'bg-surface font-semibold'
                          : 'hover:bg-surface/60'
                    }
                  >
                    <td className="py-2 px-3 text-text-primary font-medium">{row.label}</td>
                    <td className="py-2 px-3 text-right tabular-nums-mono text-text-secondary">
                      {row.gridVal}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums-mono text-text-secondary">
                      {row.pvVal}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums-mono font-semibold text-text-primary bg-[#CCFBF1]/25">
                      {row.emsVal}
                    </td>
                    <td className={`py-2 px-3 text-right tabular-nums-mono ${deltaColor}`}>
                      {row.deltaVal}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-3 py-2 bg-surface border-t border-border-subtle space-y-1 text-[11px] text-text-secondary">
          <p className="tabular-nums-mono">{t.comparison.overshootFootnote}</p>
          <p className="tabular-nums-mono">{t.comparison.socValuationFootnote}</p>
        </div>
      </section>

      {/* Recharts Grouped Bar Chart: Cost Breakdown across HC / HP / HPT / Export Credit */}
      <section className="bg-surface border border-border-subtle">
        <div className="px-3 py-2 bg-header-strip border-b border-border-subtle">
          <h3 className="text-xs sm:text-sm font-bold text-text-primary">
            {t.comparison.chartTitle}
          </h3>
          <p className="text-[11px] text-text-secondary">{t.comparison.chartSubtitle}</p>
        </div>

        <div className="p-2 sm:p-3 bg-instrument">
          <div className="w-full h-[300px] sm:h-[340px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={260}>
              <BarChart data={barChartData} margin={{ top: 12, right: 16, left: 8, bottom: 8 }}>
                <CartesianGrid stroke="#EEF1F5" strokeDasharray="2 2" />
                <XAxis
                  dataKey="scenario"
                  tick={{ fontSize: 11, fill: '#14191F', fontFamily: "'Space Grotesk', sans-serif" }}
                  stroke="#8C9AA8"
                />
                <YAxis
                  unit=" MAD"
                  tick={{ fontSize: 11, fill: '#4B5663', fontFamily: "'IBM Plex Mono', monospace" }}
                  stroke="#8C9AA8"
                  width={76}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#F5F7F9',
                    borderColor: '#8C9AA8',
                    borderRadius: '2px',
                    fontSize: '11px',
                    fontFamily: "'IBM Plex Mono', monospace",
                  }}
                />
                <Legend
                  wrapperStyle={{
                    fontSize: '11px',
                    fontFamily: "'Space Grotesk', sans-serif",
                  }}
                />
                <Bar
                  dataKey="hc"
                  name={t.comparison.chartSeries.hcCost}
                  fill="#1D4ED8"
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="hp"
                  name={t.comparison.chartSeries.hpCost}
                  fill="#D97706"
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="hpt"
                  name={t.comparison.chartSeries.hptCost}
                  fill="#DC2626"
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="exportCredit"
                  name={t.comparison.chartSeries.exportCredit}
                  fill="#15803D"
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};
