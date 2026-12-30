import React from 'react';
import { Translations } from '../../i18n/translations';

interface FooterBarProps {
  t: Translations;
}

export const FooterBar: React.FC<FooterBarProps> = ({ t }) => {
  return (
    <footer className="w-full bg-surface border-t border-border-subtle px-4 sm:px-6 h-11 grid grid-cols-[1fr_auto_1fr] items-center shrink-0">
      {/* Left spacer keeps credit centered on desktop */}
      <div aria-hidden="true" />

      {/* Center credit */}
      <p className="text-xs sm:text-sm text-text-secondary text-center whitespace-nowrap">
        <span>{t.footer.developedBy}</span>
        <span className="font-semibold text-text-primary">Abdallah Moumni</span>
      </p>

      {/* Right-aligned LinkedIn icon only */}
      <div className="flex justify-end">
        <a
          href="https://www.linkedin.com/in/abdallah-moumni"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Abdallah Moumni on LinkedIn"
          className="text-text-secondary hover:text-grid transition-colors inline-flex items-center justify-center p-1"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
          </svg>
        </a>
      </div>
    </footer>
  );
};
