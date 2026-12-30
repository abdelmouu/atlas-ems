import React from 'react';

export type BadgeTone = 'pv' | 'bess' | 'grid' | 'critical' | 'warning' | 'ok' | 'neutral' | 'curtailment';

interface KpiTileProps {
  title: React.ReactNode;
  titleSuffix?: React.ReactNode;
  accentColor: string;
  value: string;
  unit: string;
  badgeText: string;
  badgeTone: BadgeTone;
  children?: React.ReactNode;
}

const BADGE_STYLES: Record<BadgeTone, string> = {
  pv: 'bg-[#FEF3C7] text-[#92400E] border-[#D97706]',
  bess: 'bg-[#CCFBF1] text-[#115E59] border-[#0F766E]',
  grid: 'bg-[#DBEAFE] text-[#1E40AF] border-[#1D4ED8]',
  critical: 'bg-[#FEE2E2] text-[#991B1B] border-[#DC2626]',
  warning: 'bg-[#FEF9C3] text-[#854D0E] border-[#CA8A04]',
  ok: 'bg-[#DCFCE7] text-[#166534] border-[#15803D]',
  curtailment: 'bg-[#F3E8FF] text-[#6B21A8] border-[#7E22CE]',
  neutral: 'bg-header-strip text-text-secondary border-border-strong',
};

export const KpiTile: React.FC<KpiTileProps> = ({
  title,
  titleSuffix,
  accentColor,
  value,
  unit,
  badgeText,
  badgeTone,
  children,
}) => {
  return (
    <div
      className="bg-surface border border-border-subtle flex flex-col justify-between"
      style={{ borderTopWidth: '3px', borderTopColor: accentColor }}
    >
      <div className="px-2.5 sm:px-3 py-1.5 bg-header-strip border-b border-border-subtle flex items-center justify-between gap-1.5">
        <span className="text-[11px] font-semibold tracking-wider text-text-primary flex items-center gap-1 min-w-0">
          <span className="uppercase truncate">{title}</span>
          {titleSuffix && <span className="normal-case shrink-0">{titleSuffix}</span>}
        </span>
        <span
          className={`tabular-nums-mono text-[10px] font-semibold uppercase px-1.5 py-0.5 border leading-none shrink-0 ${BADGE_STYLES[badgeTone]}`}
        >
          {badgeText}
        </span>
      </div>
      <div className="px-2.5 sm:px-3 py-2.5 flex flex-col gap-2">
        <div className="flex items-baseline gap-1.5">
          <span className="tabular-nums-mono text-2xl sm:text-[26px] font-semibold tracking-tight text-text-primary leading-none">
            {value}
          </span>
          <span className="tabular-nums-mono text-xs font-medium text-text-secondary normal-case">
            {unit}
          </span>
        </div>
        {children}
      </div>
    </div>
  );
};
