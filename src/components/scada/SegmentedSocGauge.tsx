import React from 'react';

interface SegmentedSocGaugeProps {
  socPct: number;
  socMinPct?: number;
  compact?: boolean;
}

export const SegmentedSocGauge: React.FC<SegmentedSocGaugeProps> = ({
  socPct,
  socMinPct = 15,
  compact = false,
}) => {
  const clamped = Math.max(0, Math.min(100, socPct));
  const filledSegments = Math.round(clamped / 10);

  let activeColor = '#0F766E'; // normal teal
  if (clamped <= socMinPct + 0.05) {
    activeColor = '#DC2626'; // critical red at <= 15% floor
  } else if (clamped <= 25) {
    activeColor = '#CA8A04'; // warning amber <= 25%
  }

  return (
    <div
      className="flex items-center gap-1.5"
      aria-label={`BESS State of Charge ${clamped.toFixed(1)}%`}
    >
      <div
        className={`grid grid-cols-10 gap-[2px] border border-border-strong bg-instrument p-[2px] ${
          compact ? 'w-24 h-3.5' : 'w-full max-w-[160px] h-4'
        }`}
      >
        {Array.from({ length: 10 }, (_, idx) => {
          const isLit = idx < filledSegments;
          return (
            <div
              key={idx}
              className="h-full rounded-[1px]"
              style={{
                backgroundColor: isLit ? activeColor : '#DCE2E8',
              }}
            />
          );
        })}
      </div>
      <span
        className={`tabular-nums-mono font-semibold ${
          compact ? 'text-[11px]' : 'text-xs'
        }`}
        style={{ color: clamped <= socMinPct + 0.05 ? '#DC2626' : '#14191F' }}
      >
        {clamped.toFixed(1)}%
      </span>
    </div>
  );
};
