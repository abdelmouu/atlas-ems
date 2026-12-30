import React, { useMemo, useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FaultEvent, formatStepTime, SiteConfig, StepTelemetry, TariffSeason } from '../../engine/types';
import { Translations } from '../../i18n/translations';

interface PowerProfileChartProps {
  steps: readonly StepTelemetry[];
  currentStepIndex: number;
  site: SiteConfig;
  season: TariffSeason;
  faults: readonly FaultEvent[];
  t: Translations;
}

interface SeriesVisibility {
  load: boolean;
  pvUsed: boolean;
  pvCurtailed: boolean;
  bessNet: boolean;
  gridNet: boolean;
}

export const PowerProfileChart: React.FC<PowerProfileChartProps> = ({
  steps,
  currentStepIndex,
  site,
  season,
  faults,
  t,
}) => {
  const [visible, setVisible] = useState<SeriesVisibility>({
    load: true,
    pvUsed: true,
    pvCurtailed: true,
    bessNet: true,
    gridNet: true,
  });

  const toggleSeries = (key: keyof SeriesVisibility) => {
    setVisible((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const chartData = useMemo(
    () =>
      steps.map((s) => ({
        time: s.timeLabel,
        load: Number(s.loadDemandKw.toFixed(1)),
        pvUsed: Number(s.pvUsedKw.toFixed(1)),
        pvCurtailed: Number(s.pvCurtailedKw.toFixed(1)),
        bessNet: Number(s.bessNetKw.toFixed(1)),
        gridNet: Number(s.gridNetKw.toFixed(1)),
        period: s.tariffPeriod,
      })),
    [steps]
  );

  const currentTime = steps[currentStepIndex]?.timeLabel ?? '11:30';

  // Tariff ReferenceArea bands based on active season (GMT basis)
  const tariffBands = useMemo(() => {
    if (season === 'winter') {
      return [
        { x1: '00:00', x2: '07:00', fill: '#DBEAFE', opacity: 0.25, label: 'HC' },
        { x1: '07:00', x2: '17:00', fill: '#FEF3C7', opacity: 0.2, label: 'HPL' },
        { x1: '17:00', x2: '22:00', fill: '#FEE2E2', opacity: 0.3, label: 'HPT' },
        { x1: '22:00', x2: '23:45', fill: '#DBEAFE', opacity: 0.25, label: 'HC' },
      ];
    }
    return [
      { x1: '00:00', x2: '07:00', fill: '#DBEAFE', opacity: 0.25, label: 'HC' },
      { x1: '07:00', x2: '18:00', fill: '#FEF3C7', opacity: 0.2, label: 'HPL' },
      { x1: '18:00', x2: '23:00', fill: '#FEE2E2', opacity: 0.3, label: 'HPT' },
      { x1: '23:00', x2: '23:45', fill: '#DBEAFE', opacity: 0.25, label: 'HC' },
    ];
  }, [season]);

  const seriesMeta: Array<{ key: keyof SeriesVisibility; label: string; color: string; dashed?: boolean }> = [
    { key: 'load', label: t.curves.series.load, color: '#14191F' },
    { key: 'pvUsed', label: t.curves.series.pvUsed, color: '#D97706' },
    { key: 'pvCurtailed', label: t.curves.series.pvCurtailed, color: '#7E22CE', dashed: true },
    { key: 'bessNet', label: t.curves.series.bessNet, color: '#0F766E' },
    { key: 'gridNet', label: t.curves.series.gridNet, color: '#1D4ED8' },
  ];

  return (
    <div className="bg-surface border border-border-subtle">
      <div className="px-3 py-2 bg-header-strip border-b border-border-subtle flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xs sm:text-sm font-semibold text-text-primary">
            {t.curves.primaryTitle}
          </h2>
          <p className="text-[11px] text-text-secondary">{t.curves.primarySubtitle}</p>
        </div>
        <div className="flex items-center gap-3 text-[11px] tabular-nums-mono">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 border border-[#1D4ED8]/70 bg-[#BFDBFE]" />
            HC
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 border border-[#D97706]/70 bg-[#FDE68A]" />
            HPL
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 border border-[#DC2626]/70 bg-[#FECACA]" />
            HPT
          </span>
        </div>
      </div>

      {/* Interactive series visibility toggles */}
      <div className="px-3 py-2 border-b border-border-subtle bg-surface flex flex-wrap items-center gap-2">
        {seriesMeta.map((item) => {
          const active = visible[item.key];
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => toggleSeries(item.key)}
              className={`px-2 py-1 text-[11px] font-medium border flex items-center gap-1.5 transition-colors ${
                active
                  ? 'bg-instrument border-border-strong text-text-primary'
                  : 'bg-canvas border-border-subtle text-text-secondary opacity-60'
              }`}
            >
              <span
                className="w-3 h-0.5 inline-block"
                style={{
                  backgroundColor: item.dashed ? 'transparent' : item.color,
                  borderTop: item.dashed ? `2px dashed ${item.color}` : 'none',
                }}
              />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Explicit fixed container height prevents Recharts 0px collapse on tab switch */}
      <div className="p-2 sm:p-3 bg-instrument">
        <div className="w-full h-[380px] sm:h-[440px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={340}>
            <ComposedChart data={chartData} margin={{ top: 14, right: 16, left: 4, bottom: 8 }}>
              <defs>
                <pattern
                  id="curtailment-hatch"
                  width="6"
                  height="6"
                  patternTransform="rotate(45 0 0)"
                  patternUnits="userSpaceOnUse"
                >
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#7E22CE" strokeWidth="1.5" strokeOpacity="0.45" />
                </pattern>
              </defs>

              {tariffBands.map((band, idx) => (
                <ReferenceArea
                  key={`${band.label}-${idx}`}
                  x1={band.x1}
                  x2={band.x2}
                  fill={band.fill}
                  fillOpacity={band.opacity}
                  ifOverflow="extendDomain"
                  label={
                    idx < 3 || season === 'winter'
                      ? {
                          value: band.label,
                          position: 'insideTop',
                          fill: '#4B5663',
                          fontSize: 10,
                          fontWeight: 600,
                          fontFamily: "'IBM Plex Mono', monospace",
                        }
                      : undefined
                  }
                />
              ))}

              <CartesianGrid stroke="#EEF1F5" strokeDasharray="2 2" />
              <XAxis
                dataKey="time"
                minTickGap={34}
                tick={{ fontSize: 11, fill: '#4B5663', fontFamily: "'IBM Plex Mono', monospace" }}
                stroke="#8C9AA8"
              />
              <YAxis
                unit=" kW"
                tick={{ fontSize: 11, fill: '#4B5663', fontFamily: "'IBM Plex Mono', monospace" }}
                stroke="#8C9AA8"
                width={74}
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

              {/* Zero axis reference */}
              <ReferenceLine y={0} stroke="#8C9AA8" strokeWidth={1} />

              {/* Subscribed Power Limit horizontal dashed red line */}
              <ReferenceLine
                y={site.subscribedPowerKw}
                stroke="#DC2626"
                strokeDasharray="6 4"
                strokeWidth={1.5}
                label={{
                  value: `${t.curves.series.subscribedLimit} (${site.subscribedPowerKw} kW)`,
                  position: 'insideTopRight',
                  fill: '#DC2626',
                  fontSize: 10,
                  fontFamily: "'IBM Plex Mono', monospace",
                }}
              />

              {/* Fault injection vertical markers */}
              {faults.map((f) => {
                const faultTime = formatStepTime(f.startStep);
                return (
                  <ReferenceLine
                    key={`${f.type}-${f.startStep}`}
                    x={faultTime}
                    stroke={f.type === 'grid_outage' ? '#DC2626' : '#CA8A04'}
                    strokeDasharray="3 3"
                    strokeWidth={1.5}
                    label={{
                      value: `${t.curves.faultMarker}: ${faultTime}`,
                      position: 'insideTopLeft',
                      fill: f.type === 'grid_outage' ? '#DC2626' : '#CA8A04',
                      fontSize: 10,
                      fontFamily: "'IBM Plex Mono', monospace",
                    }}
                  />
                );
              })}

              {/* Current simulation time cursor */}
              <ReferenceLine
                x={currentTime}
                stroke="#14191F"
                strokeWidth={1.8}
              />

              {visible.pvUsed && (
                <Area
                  type="monotone"
                  dataKey="pvUsed"
                  name={t.curves.series.pvUsed}
                  stroke="#D97706"
                  fill="#D97706"
                  fillOpacity={0.14}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              )}

              {visible.pvCurtailed && (
                <Area
                  type="monotone"
                  dataKey="pvCurtailed"
                  name={t.curves.series.pvCurtailed}
                  stroke="#7E22CE"
                  strokeDasharray="4 3"
                  fill="url(#curtailment-hatch)"
                  strokeWidth={1.8}
                  isAnimationActive={false}
                />
              )}

              {visible.bessNet && (
                <Line
                  type="monotone"
                  dataKey="bessNet"
                  name={t.curves.series.bessNet}
                  stroke="#0F766E"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              )}

              {visible.gridNet && (
                <Line
                  type="monotone"
                  dataKey="gridNet"
                  name={t.curves.series.gridNet}
                  stroke="#1D4ED8"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              )}

              {visible.load && (
                <Line
                  type="stepAfter"
                  dataKey="load"
                  name={t.curves.series.load}
                  stroke="#14191F"
                  strokeWidth={2.2}
                  dot={false}
                  isAnimationActive={false}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
