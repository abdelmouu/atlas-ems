import React, { useMemo, useState } from 'react';
import { Check, CheckCheck, Clock } from 'lucide-react';
import { AlarmEntry, AlarmSeverity } from '../../engine/types';
import { Language, Translations } from '../../i18n/translations';

interface AlarmsViewProps {
  alarms: readonly AlarmEntry[];
  currentStepIndex: number;
  currentTimeLabel: string;
  ackedIds: ReadonlySet<string>;
  onAckAlarm: (id: string) => void;
  onAckAll: () => void;
  lang: Language;
  t: Translations;
}

type FilterOption = 'ALL' | AlarmSeverity;

const SEVERITY_STYLES: Record<AlarmSeverity, string> = {
  CRITICAL: 'bg-[#FEE2E2] text-critical border-critical',
  WARNING: 'bg-[#FEF9C3] text-[#854D0E] border-warning',
  INFO: 'bg-[#DBEAFE] text-info border-info',
};

const PROJECTED_SEVERITY_STYLES: Record<AlarmSeverity, string> = {
  CRITICAL: 'bg-canvas text-text-secondary border-dashed border-critical/60',
  WARNING: 'bg-canvas text-text-secondary border-dashed border-warning/70',
  INFO: 'bg-canvas text-text-secondary border-dashed border-border-strong',
};

export const AlarmsView: React.FC<AlarmsViewProps> = ({
  alarms,
  currentStepIndex,
  currentTimeLabel,
  ackedIds,
  onAckAlarm,
  onAckAll,
  lang,
  t,
}) => {
  const [filter, setFilter] = useState<FilterOption>('ALL');
  const [showProjected, setShowProjected] = useState<boolean>(false);

  const { activeAlarms, projectedCount } = useMemo(() => {
    const active: AlarmEntry[] = [];
    let projected = 0;
    for (const a of alarms) {
      if (a.stepIndex <= currentStepIndex) {
        active.push(a);
      } else {
        projected++;
      }
    }
    return { activeAlarms: active, projectedCount: projected };
  }, [alarms, currentStepIndex]);

  const visiblePool = useMemo(
    () => (showProjected ? alarms : activeAlarms),
    [showProjected, alarms, activeAlarms]
  );

  const counts = useMemo(() => {
    let critical = 0;
    let warning = 0;
    let info = 0;
    for (const a of visiblePool) {
      if (a.severity === 'CRITICAL') critical++;
      else if (a.severity === 'WARNING') warning++;
      else info++;
    }
    // Unacknowledged ALWAYS counts strictly causal active alarms (stepIndex <= currentStepIndex)
    const unacked = activeAlarms.filter((a) => !ackedIds.has(a.id)).length;
    return { critical, warning, info, unacked, total: visiblePool.length };
  }, [visiblePool, activeAlarms, ackedIds]);

  const filteredAlarms = useMemo(() => {
    const list =
      filter === 'ALL' ? [...visiblePool] : visiblePool.filter((a) => a.severity === filter);
    return list.sort((a, b) => b.stepIndex - a.stepIndex);
  }, [visiblePool, filter]);

  const filterButtons: Array<{ id: FilterOption; label: string; count: number }> = [
    { id: 'ALL', label: t.alarms.filterAll, count: counts.total },
    { id: 'CRITICAL', label: t.alarms.filterCritical, count: counts.critical },
    { id: 'WARNING', label: t.alarms.filterWarning, count: counts.warning },
    { id: 'INFO', label: t.alarms.filterInfo, count: counts.info },
  ];

  return (
    <section className="bg-surface border border-border-subtle">
      <div className="px-3 py-2 bg-header-strip border-b border-border-subtle flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xs sm:text-sm font-bold text-text-primary">{t.alarms.title}</h2>
          <p className="text-[11px] text-text-secondary">{t.alarms.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="tabular-nums-mono text-[11px] font-semibold text-text-primary bg-instrument border border-border-strong px-2 py-1">
            {t.alarms.unacknowledgedCount}:{' '}
            <span className={counts.unacked > 0 ? 'text-critical' : 'text-ok'}>
              {counts.unacked}
            </span>
          </span>
          <button
            type="button"
            onClick={onAckAll}
            disabled={counts.unacked === 0}
            className="px-2.5 py-1 text-xs font-semibold bg-instrument border border-border-strong text-text-primary hover:bg-canvas disabled:opacity-45 flex items-center gap-1.5"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>{t.alarms.ackAll}</span>
          </button>
        </div>
      </div>

      {/* Severity Filter Pills + Causal Projected Toggle */}
      <div className="px-3 py-2 border-b border-border-subtle bg-surface flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`px-2.5 py-1 text-[11px] font-semibold border tabular-nums-mono ${
                filter === btn.id
                  ? 'bg-text-primary text-instrument border-text-primary'
                  : 'bg-instrument text-text-secondary border-border-subtle hover:border-border-strong'
              }`}
            >
              {btn.label} ({btn.count})
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowProjected((prev) => !prev)}
          aria-pressed={showProjected}
          data-toggle-projected="true"
          className={`px-2.5 py-1 text-[11px] font-semibold border tabular-nums-mono inline-flex items-center gap-1.5 ${
            showProjected
              ? 'bg-header-strip text-text-primary border-dashed border-border-strong'
              : 'bg-instrument text-text-secondary border-border-subtle hover:border-border-strong'
          }`}
        >
          <Clock className="w-3 h-3" />
          <span>
            {t.alarms.showProjected} (&gt; {currentTimeLabel})
          </span>
          {projectedCount > 0 && (
            <span className="px-1 py-0.5 text-[10px] leading-none bg-canvas border border-border-subtle text-text-primary">
              {projectedCount}
            </span>
          )}
        </button>
      </div>

      {/* SCADA Event Ledger Table */}
      <div className="overflow-x-auto bg-instrument">
        {filteredAlarms.length === 0 ? (
          <div className="p-8 text-center text-xs text-text-secondary">{t.alarms.empty}</div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface border-b border-border-strong text-[11px] uppercase tracking-wider text-text-secondary">
                <th className="py-2 px-3 font-semibold">{t.alarms.columns.time}</th>
                <th className="py-2 px-3 font-semibold">{t.alarms.columns.severity}</th>
                <th className="py-2 px-3 font-semibold">{t.alarms.columns.source}</th>
                <th className="py-2 px-3 font-semibold">{t.alarms.columns.message}</th>
                <th className="py-2 px-3 font-semibold text-right">{t.alarms.columns.status}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filteredAlarms.map((alarm) => {
                const isProjected = alarm.stepIndex > currentStepIndex;
                const isAcked = ackedIds.has(alarm.id);
                const msg = lang === 'fr' ? alarm.messageFr : alarm.messageEn;

                return (
                  <tr
                    key={alarm.id}
                    data-projected={isProjected ? 'true' : 'false'}
                    className={
                      isProjected
                        ? 'bg-canvas/65 text-text-secondary border-y border-dashed border-border-strong'
                        : isAcked
                          ? 'bg-instrument text-text-secondary'
                          : 'bg-surface/70'
                    }
                  >
                    <td className="py-2 px-3 tabular-nums-mono font-semibold whitespace-nowrap text-text-primary">
                      {alarm.timeLabel}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span
                        className={`tabular-nums-mono text-[10px] font-semibold px-1.5 py-0.5 border ${
                          isProjected
                            ? PROJECTED_SEVERITY_STYLES[alarm.severity]
                            : SEVERITY_STYLES[alarm.severity]
                        }`}
                      >
                        {alarm.severity}
                      </span>
                    </td>
                    <td className="py-2 px-3 tabular-nums-mono whitespace-nowrap text-text-secondary">
                      {alarm.source}
                    </td>
                    <td className={`py-2 px-3 ${isProjected ? 'text-text-secondary' : 'text-text-primary'}`}>
                      <span className="tabular-nums-mono text-[10px] text-text-secondary mr-1.5">
                        [{alarm.code}]
                      </span>
                      <span>{msg}</span>
                    </td>
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      {isProjected ? (
                        <span className="inline-flex items-center tabular-nums-mono text-[10px] font-semibold text-text-secondary px-2 py-0.5 border border-dashed border-border-strong bg-surface">
                          {t.alarms.projectedBadge}
                        </span>
                      ) : isAcked ? (
                        <span className="inline-flex items-center gap-1 tabular-nums-mono text-[10px] font-semibold text-ok px-2 py-0.5 border border-border-subtle bg-instrument">
                          <Check className="w-3 h-3" />
                          {t.alarms.acked}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAckAlarm(alarm.id)}
                          className="px-2.5 py-0.5 text-[10px] font-semibold tabular-nums-mono bg-instrument border border-border-strong text-text-primary hover:bg-header-strip"
                        >
                          {t.alarms.ack}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};
