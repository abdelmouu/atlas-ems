import React, { useMemo } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SiteConfig, StepTelemetry } from '../../engine/types';
import { Translations } from '../../i18n/translations';

interface SecondaryTelemetryChartProps {
  steps: readonly StepTelemetry[];
  currentStepIndex: number;
  site: SiteConfig;
  t: Translations;
}

export const SecondaryTelemetryChart: React.FC<SecondaryTelemetryChartProps> = ({
  steps,
  currentStepIndex,
  site,
  t,
}) => {
  const chartData = useMemo(
    () =>
      steps.map((s) => ({
        time: s.timeLabel,
        soc: Number(s.socEndPct.toFixed(1)),
        cellTemp: Number(s.cellTempC.toFixed(1)),
      })),
    [steps]
  );

  const currentTime = steps[currentStepIndex]?.timeLabel ?? '11:30';

  return (
    <div className="bg-surface border border-border-subtle">
      <div className="px-3 py-2 bg-header-strip border-b border-border-subtle flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs sm:text-sm font-semibold text-text-primary">
            {t.curves.secondaryTitle}
          </h3>
          <p className="text-[11px] text-text-secondary">{t.curves.secondarySubtitle}</p>
        </div>
        <div className="flex items-center gap-4 text-[11px] tabular-nums-mono">
          <span className="inline-flex items-center gap-1.5 text-bess font-medium">
            <span className="w-3 h-0.5 bg-bess inline-block" />
            {t.curves.series.soc}
          </span>
          <span className="inline-flex items-center gap-1.5 text-pv font-medium">
            <span className="w-3 h-0.5 bg-pv inline-block" />
            {t.curves.series.cellTemp}
          </span>
        </div>
      </div>

      <div className="p-2 sm:p-3 bg-instrument">
        <div className="w-full h-[260px] sm:h-[300px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240}>
            <ComposedChart data={chartData} margin={{ top: 12, right: 16, left: 4, bottom: 8 }}>
              <CartesianGrid stroke="#EEF1F5" strokeDasharray="2 2" />
              <XAxis
                dataKey="time"
                minTickGap={34}
                tick={{ fontSize: 11, fill: '#4B5663', fontFamily: "'IBM Plex Mono', monospace" }}
                stroke="#8C9AA8"
              />
              <YAxis
                yAxisId="soc"
                domain={[0, 100]}
                unit="%"
                tick={{ fontSize: 11, fill: '#0F766E', fontFamily: "'IBM Plex Mono', monospace" }}
                stroke="#0F766E"
                width={54}
              />
              <YAxis
                yAxisId="temp"
                orientation="right"
                domain={[0, 80]}
                ticks={[0, 20, 40, 60, 80]}
                tickFormatter={(v: number) => `${v} °C`}
                tick={{ fontSize: 11, fill: '#D97706', fontFamily: "'IBM Plex Mono', monospace" }}
                stroke="#D97706"
                width={58}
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

              {/* SoC operating limits: 15% floor and 95% ceiling */}
              <ReferenceLine
                yAxisId="soc"
                y={site.socMinPct}
                stroke="#DC2626"
                strokeDasharray="4 4"
                strokeWidth={1.2}
                label={{
                  value: `SoC Min ${site.socMinPct}%`,
                  position: 'insideBottomLeft',
                  fill: '#DC2626',
                  fontSize: 10,
                  fontFamily: "'IBM Plex Mono', monospace",
                }}
              />
              <ReferenceLine
                yAxisId="soc"
                y={site.socMaxPct}
                stroke="#0F766E"
                strokeDasharray="4 4"
                strokeWidth={1.2}
                label={{
                  value: `SoC Max ${site.socMaxPct}%`,
                  position: 'insideTopLeft',
                  fill: '#0F766E',
                  fontSize: 10,
                  fontFamily: "'IBM Plex Mono', monospace",
                }}
              />

              {/* Current simulation time cursor */}
              <ReferenceLine
                yAxisId="soc"
                x={currentTime}
                stroke="#14191F"
                strokeWidth={1.8}
              />

              <Area
                yAxisId="soc"
                type="monotone"
                dataKey="soc"
                name={t.curves.series.soc}
                stroke="#0F766E"
                fill="#0F766E"
                fillOpacity={0.14}
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Line
                yAxisId="temp"
                type="monotone"
                dataKey="cellTemp"
                name={t.curves.series.cellTemp}
                stroke="#D97706"
                strokeWidth={1.8}
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
