import React from 'react';
import { ExternalLink, X } from 'lucide-react';
import {
  ANRE_DECISION_REF,
  ONEE_MT_TARIFF_SOURCE,
  ONEE_MT_TARIFF_VERSION,
} from '../../data/tariffs';
import { Translations } from '../../i18n/translations';

interface SpecsModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: Translations;
}

export const SpecsModal: React.FC<SpecsModalProps> = ({ isOpen, onClose, t }) => {
  if (!isOpen) return null;

  const sections = [
    { title: t.specs.sections.pvTitle, bullets: t.specs.sections.pvBody },
    { title: t.specs.sections.bessTitle, bullets: t.specs.sections.bessBody },
    { title: t.specs.sections.balanceTitle, bullets: t.specs.sections.balanceBody },
    { title: t.specs.sections.tariffTitle, bullets: t.specs.sections.tariffBody },
    { title: t.specs.sections.law8221Title, bullets: t.specs.sections.law8221Body },
    { title: t.specs.sections.valuationTitle, bullets: t.specs.sections.valuationBody },
    { title: t.specs.sections.assumptionsTitle, bullets: t.specs.sections.assumptionsBody },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div className="fixed inset-0 bg-[#14191F]/45" onClick={onClose} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.specs.title}
        className="relative z-10 w-full max-w-3xl max-h-[88vh] bg-surface border border-border-strong flex flex-col"
      >
        <div className="px-4 py-3 bg-header-strip border-b border-border-strong flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-text-primary">{t.specs.title}</h2>
            <p className="text-[11px] text-text-secondary">{t.specs.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.specs.close}
            className="p-1.5 bg-instrument border border-border-strong text-text-primary hover:bg-canvas"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-canvas">
          {/* Regulatory & Tariff Metadata Strip */}
          <div className="bg-surface border border-border-strong p-3 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">
              {t.specs.tariffMetaTitle}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px] tabular-nums-mono text-text-primary">
              <div className="bg-instrument border border-border-subtle px-2 py-1">
                <span className="text-text-secondary block text-[9.5px]">SOURCE</span>
                <span className="font-semibold">{ONEE_MT_TARIFF_SOURCE}</span>
              </div>
              <div className="bg-instrument border border-border-subtle px-2 py-1">
                <span className="text-text-secondary block text-[9.5px]">VERSION</span>
                <span className="font-semibold">{ONEE_MT_TARIFF_VERSION}</span>
              </div>
              <div className="bg-instrument border border-border-subtle px-2 py-1">
                <span className="text-text-secondary block text-[9.5px]">EXPORT REF</span>
                <span className="font-semibold">{ANRE_DECISION_REF}</span>
              </div>
            </div>
          </div>

          {sections.map((section) => (
            <div key={section.title} className="bg-instrument border border-border-subtle p-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-text-primary border-b border-border-subtle pb-1.5 mb-2">
                {section.title}
              </h3>
              <ul className="space-y-1.5 text-xs text-text-secondary leading-relaxed list-disc pl-4">
                {section.bullets.map((line, idx) => (
                  <li key={idx} className="tabular-nums-mono text-[11px] text-text-primary">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Subtle author footer: LinkedIn only */}
        <footer className="px-4 py-2.5 bg-surface border-t border-border-strong flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-secondary">
          <span className="font-medium text-text-primary">{t.specs.footerCredit}</span>
          <div className="flex items-center tabular-nums-mono">
            <a
              href="https://www.linkedin.com/in/abdallah-moumni"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-grid hover:underline"
            >
              <span>LinkedIn</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
};
