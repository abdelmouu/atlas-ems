import React, { useMemo, useState } from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { AlarmEntry, AlarmSeverity } from '../../engine/types';
import { Language, Translations } from '../../i18n/translations';

interface AlarmsViewProps {
  alarms: readonly AlarmEntry[];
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

export const AlarmsView: React.FC<AlarmsViewProps> = ({
  alarms,
  ackedIds,
  onAckAlarm,
  onAckAll,
  lang,
  t,
}) => {
  const [filter, setFilter] = useState<FilterOption>('ALL');

  const counts = useMemo(() => {
    let critical = 0;
    let warning = 0;
    let info = 0;
    let unacked = 0;
    for (const a of alarms) {
      if (a.severity === 'CRITICAL') critical++;
      else if (a.severity === 'WARNING') warning++;
      else info++;
      if (!ackedIds.has(a.id)) unacked++;
    }
    return { critical, warning, info, unacked, total: alarms.length };
  }, [alarms, ackedIds]);

  const filteredAlarms = useMemo(() => {
    const list =
      filter === 'ALL' ? [...alarms] : alarms.filter((a) => a.severity === filter);
    return list.sort((a, b) => b.stepIndex - a.stepIndex);
  }, [alarms, filter]);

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

        <div className="flex items-center gap-2">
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

      {/* Severity Filter Pills */}
      <div className="px-3 py-2 border-b border-border-subtle bg-surface flex flex-wrap items-center gap-1.5">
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
                const isAcked = ackedIds.has(alarm.id);
                const msg = lang === 'fr' ? alarm.messageFr : alarm.messageEn;

                return (
                  <tr
                    key={alarm.id}
                    className={isAcked ? 'bg-instrument text-text-secondary' : 'bg-surface/70'}
                  >
                    <td className="py-2 px-3 tabular-nums-mono font-semibold whitespace-nowrap text-text-primary">
                      {alarm.timeLabel}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span
                        className={`tabular-nums-mono text-[10px] font-semibold px-1.5 py-0.5 border ${SEVERITY_STYLES[alarm.severity]}`}
                      >
                        {alarm.severity}
                      </span>
                    </td>
                    <td className="py-2 px-3 tabular-nums-mono whitespace-nowrap text-text-secondary">
                      {alarm.source}
                    </td>
                    <td className="py-2 px-3 text-text-primary">
                      <span className="tabular-nums-mono text-[10px] text-text-secondary mr-1.5">
                        [{alarm.code}]
                      </span>
                      <span>{msg}</span>
                    </td>
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      {isAcked ? (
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
