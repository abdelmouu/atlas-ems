import React from 'react';
import { ExternalLink, X } from 'lucide-react';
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

        {/* Subtle author footer per spec */}
        <footer className="px-4 py-2.5 bg-surface border-t border-border-strong flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-secondary">
          <span className="font-medium text-text-primary">{t.specs.footerCredit}</span>
          <div className="flex items-center gap-3 tabular-nums-mono">
            <a
              href="https://linkedin.com/in/abdallah-moumni"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-grid hover:underline"
            >
              <span>LinkedIn</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span className="text-border-strong">|</span>
            <a
              href="https://github.com/abdelmouu"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-grid hover:underline"
            >
              <span>GitHub</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
};
