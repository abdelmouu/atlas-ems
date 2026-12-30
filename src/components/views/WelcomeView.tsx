import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Language, Translations } from '../../i18n/translations';
import { AtlasLogo } from '../common/AtlasLogo';
import { FooterBar } from '../layout/FooterBar';

interface WelcomeViewProps {
  lang: Language;
  onSetLang: (lang: Language) => void;
  onLaunch: () => void;
  isReturningGuide: boolean;
  t: Translations;
}

// Locked anchor coordinates for live animated IEC 60617 mini schematic (viewBox="0 0 420 278")
const GRID_X = 210;
const BUS_Y = 114;
const PV_X = 76;
const BESS_X = 210;
const LOAD_X = 344;

const MiniBreaker: React.FC<{ x: number; y: number; id: string; side?: 'left' | 'right' }> = ({
  x,
  y,
  id,
  side = 'right',
}) => (
  <g>
    <rect x={x - 8} y={y} width="16" height="22" fill="#FFFFFF" stroke="#14191F" strokeWidth="1.4" />
    <circle cx={x} cy={y + 4.5} r="1.7" fill="#14191F" />
    <circle cx={x} cy={y + 17.5} r="1.7" fill="#14191F" />
    <line x1={x} y1={y + 4.5} x2={x} y2={y + 17.5} stroke="#14191F" strokeWidth="1.8" />
    <text
      x={side === 'left' ? x - 13 : x + 13}
      y={y + 14.5}
      textAnchor={side === 'left' ? 'end' : 'start'}
      fill="#4B5663"
      fontSize="9"
      fontWeight="600"
      fontFamily="'IBM Plex Mono', monospace"
    >
      {id}
    </text>
  </g>
);

const MiniSubstationSvg: React.FC = () => {
  return (
    <div className="bg-instrument border border-border-subtle">
      <svg
        viewBox="0 0 420 278"
        className="w-full h-auto block select-none bg-instrument"
        role="img"
        aria-label="IEC 60617 Single-Line Substation Preview"
      >
        <defs>
          <pattern id="welcome-mini-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#EEF1F5" strokeWidth="1" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="420" height="278" fill="#FFFFFF" />
        <rect x="0" y="0" width="420" height="278" fill="url(#welcome-mini-grid)" />

        {/* TOP: ONEE 22 kV -> TR-01 -> CB-01 -> 400 V AC BUS */}
        <g>
          <rect x="148" y="8" width="124" height="22" fill="#F5F7F9" stroke="#1D4ED8" strokeWidth="1.4" />
          <text
            x={GRID_X}
            y="22.5"
            textAnchor="middle"
            fill="#1D4ED8"
            fontSize="10"
            fontWeight="700"
            fontFamily="'Space Grotesk', sans-serif"
          >
            ONEE 22 kV
          </text>

          <line x1={GRID_X} y1="30" x2={GRID_X} y2="40" stroke="#8C9AA8" strokeWidth="2.2" />

          {/* IEC 60617 Two-Winding Transformer */}
          <circle cx={GRID_X} cy="48" r="8" fill="#FFFFFF" stroke="#14191F" strokeWidth="1.5" />
          <circle cx={GRID_X} cy="59" r="8" fill="none" stroke="#14191F" strokeWidth="1.5" />
          <text
            x="194"
            y="57"
            textAnchor="end"
            fill="#4B5663"
            fontSize="9"
            fontWeight="600"
            fontFamily="'IBM Plex Mono', monospace"
          >
            TR-01
          </text>

          <line x1={GRID_X} y1="67" x2={GRID_X} y2="75" stroke="#8C9AA8" strokeWidth="2.2" />
          <MiniBreaker x={GRID_X} y={75} id="CB-01" side="left" />
          <line x1={GRID_X} y1="97" x2={GRID_X} y2={BUS_Y} stroke="#8C9AA8" strokeWidth="2.2" />

          {/* Compact Grid IDLE badge to the right of CB-01 */}
          <rect x="248" y="54" width="148" height="38" fill="#F5F7F9" stroke="#C4CDD6" strokeWidth="1" />
          <text x="256" y="70" fill="#14191F" fontSize="11.5" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            0.0 kW
          </text>
          <text x="388" y="70" textAnchor="end" fill="#4B5663" fontSize="8.5" fontWeight="700" fontFamily="'IBM Plex Mono', monospace">
            IDLE
          </text>
          <text x="256" y="84" fill="#15803D" fontSize="8.5" fontFamily="'IBM Plex Mono', monospace">
            LIMIT ≤ 350 kW
          </text>
        </g>

        {/* CENTER: 400 V AC BUS */}
        <g>
          <line x1="20" y1={BUS_Y} x2="400" y2={BUS_Y} stroke="#14191F" strokeWidth="5" />
          <circle cx={PV_X} cy={BUS_Y} r="4" fill="#14191F" />
          <circle cx={BESS_X} cy={BUS_Y} r="4" fill="#14191F" />
          <circle cx={LOAD_X} cy={BUS_Y} r="4" fill="#14191F" />
          <text x="22" y="106" fill="#14191F" fontSize="9.5" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
            400 V AC BUS
          </text>
          <text x="398" y="106" textAnchor="end" fill="#4B5663" fontSize="9" fontFamily="'IBM Plex Mono', monospace">
            11:30 | HP
          </text>
        </g>

        {/* BOTTOM-LEFT: SOLAR PV -> CB-02 -> BUS */}
        <g>
          <line x1={PV_X} y1="184" x2={PV_X} y2="154" stroke="#C4CDD6" strokeWidth="3.5" />
          <line
            x1={PV_X}
            y1="184"
            x2={PV_X}
            y2="154"
            stroke="#D97706"
            strokeWidth="2.2"
            className="scada-flow-active-fwd"
            style={{ animationDuration: '0.75s' }}
          />
          <line x1={PV_X} y1="132" x2={PV_X} y2={BUS_Y} stroke="#C4CDD6" strokeWidth="3.5" />
          <line
            x1={PV_X}
            y1="132"
            x2={PV_X}
            y2={BUS_Y}
            stroke="#D97706"
            strokeWidth="2.2"
            className="scada-flow-active-fwd"
            style={{ animationDuration: '0.75s' }}
          />
          <polygon points={`${PV_X - 4},173 ${PV_X + 4},173 ${PV_X},165`} fill="#D97706" />
          <MiniBreaker x={PV_X} y={132} id="CB-02" side="right" />

          <rect x="16" y="184" width="120" height="80" fill="#F5F7F9" stroke="#D97706" strokeWidth="1.4" />
          <rect x="16" y="184" width="120" height="19" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />
          <text x="76" y="197" textAnchor="middle" fill="#92400E" fontSize="9.5" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
            SOLAR PV
          </text>
          <text x="76" y="224" textAnchor="middle" fill="#14191F" fontSize="15" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            368 kW
          </text>
          <text x="76" y="241" textAnchor="middle" fill="#D97706" fontSize="9" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            GEN | 500 kWp
          </text>
          <text x="76" y="255" textAnchor="middle" fill="#4B5663" fontSize="8.5" fontFamily="'IBM Plex Mono', monospace">
            956 W/m² | 55 °C
          </text>
        </g>

        {/* BOTTOM-CENTER: BESS <- CB-03 <- BUS */}
        <g>
          <line x1={BESS_X} y1="184" x2={BESS_X} y2="154" stroke="#C4CDD6" strokeWidth="3.5" />
          <line
            x1={BESS_X}
            y1="184"
            x2={BESS_X}
            y2="154"
            stroke="#0F766E"
            strokeWidth="2.2"
            className="scada-flow-active-rev"
            style={{ animationDuration: '1.15s' }}
          />
          <line x1={BESS_X} y1="132" x2={BESS_X} y2={BUS_Y} stroke="#C4CDD6" strokeWidth="3.5" />
          <line
            x1={BESS_X}
            y1="132"
            x2={BESS_X}
            y2={BUS_Y}
            stroke="#0F766E"
            strokeWidth="2.2"
            className="scada-flow-active-rev"
            style={{ animationDuration: '1.15s' }}
          />
          <polygon points={`${BESS_X - 4},165 ${BESS_X + 4},165 ${BESS_X},173`} fill="#0F766E" />
          <MiniBreaker x={BESS_X} y={132} id="CB-03" side="right" />

          <rect x="150" y="184" width="120" height="80" fill="#F5F7F9" stroke="#0F766E" strokeWidth="1.4" />
          <rect x="150" y="184" width="120" height="19" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1" />
          <text x="210" y="197" textAnchor="middle" fill="#115E59" fontSize="9.5" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
            BESS
          </text>
          <text x="210" y="222" textAnchor="middle" fill="#14191F" fontSize="15" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            -156 kW
          </text>
          <text x="210" y="238" textAnchor="middle" fill="#0F766E" fontSize="9" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            CHARGE | 89.5%
          </text>
          <rect x="168" y="246" width="84" height="10" fill="#FFFFFF" stroke="#8C9AA8" strokeWidth="1" />
          {Array.from({ length: 10 }, (_, idx) => (
            <rect
              key={idx}
              x={170 + idx * 8}
              y="248"
              width="6"
              height="6"
              fill={idx < 9 ? '#0F766E' : '#DCE2E8'}
            />
          ))}
        </g>

        {/* BOTTOM-RIGHT: BUS -> CB-04 -> PLANT LOAD */}
        <g>
          <line x1={LOAD_X} y1={BUS_Y} x2={LOAD_X} y2="132" stroke="#C4CDD6" strokeWidth="3.5" />
          <line
            x1={LOAD_X}
            y1={BUS_Y}
            x2={LOAD_X}
            y2="132"
            stroke="#14191F"
            strokeWidth="2.2"
            className="scada-flow-active-fwd"
            style={{ animationDuration: '0.95s' }}
          />
          <line x1={LOAD_X} y1="154" x2={LOAD_X} y2="184" stroke="#C4CDD6" strokeWidth="3.5" />
          <line
            x1={LOAD_X}
            y1="154"
            x2={LOAD_X}
            y2="184"
            stroke="#14191F"
            strokeWidth="2.2"
            className="scada-flow-active-fwd"
            style={{ animationDuration: '0.95s' }}
          />
          <polygon points={`${LOAD_X - 4},165 ${LOAD_X + 4},165 ${LOAD_X},173`} fill="#14191F" />
          <MiniBreaker x={LOAD_X} y={132} id="CB-04" side="left" />

          <rect x="284" y="184" width="120" height="80" fill="#F5F7F9" stroke="#14191F" strokeWidth="1.4" />
          <rect x="284" y="184" width="120" height="19" fill="#DCE2E8" stroke="#14191F" strokeWidth="1" />
          <text x="344" y="197" textAnchor="middle" fill="#14191F" fontSize="9.5" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
            PLANT LOAD
          </text>
          <text x="344" y="224" textAnchor="middle" fill="#14191F" fontSize="15" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            212 kW
          </text>
          <text x="344" y="241" textAnchor="middle" fill="#15803D" fontSize="9" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            NORMAL
          </text>
          <text x="344" y="255" textAnchor="middle" fill="#4B5663" fontSize="8.5" fontFamily="'IBM Plex Mono', monospace">
            236 kVA | 400 V
          </text>
        </g>
      </svg>
    </div>
  );
};

export const WelcomeView: React.FC<WelcomeViewProps> = ({
  lang,
  onSetLang,
  onLaunch,
  isReturningGuide,
  t,
}) => {
  const [showTour, setShowTour] = useState(false);

  const tariffSegments = [
    { label: 'HC', rate: '0.7131 MAD', widthPct: (7 / 24) * 100, bg: '#DBEAFE', text: '#1E40AF' },
    { label: 'HP', rate: '0.9736 MAD', widthPct: (10 / 24) * 100, bg: '#FEF3C7', text: '#92400E' },
    { label: 'HPT', rate: '1.3645 MAD', widthPct: (5 / 24) * 100, bg: '#FEE2E2', text: '#991B1B' },
    { label: 'HC', rate: '0.71', widthPct: (2 / 24) * 100, bg: '#DBEAFE', text: '#1E40AF' },
  ];

  const pillColors = ['#D97706', '#0F766E', '#1D4ED8'];
  const bulletColors = ['#1D4ED8', '#DC2626', '#0F766E'];

  return (
    <div className="min-h-screen bg-canvas text-text-primary flex flex-col relative">
      {/* Ultra-subtle 24px #DCE2E8 architectural drafting grid */}
      <svg aria-hidden="true" className="pointer-events-none fixed inset-0 w-full h-full z-0">
        <defs>
          <pattern id="welcome-canvas-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#DCE2E8" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#welcome-canvas-grid)" />
      </svg>

      {/* Main Centered Minimalist Hero Frame */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-3 py-3 sm:px-6 sm:py-8">
        <div className="max-w-5xl w-full bg-instrument border border-border-subtle rounded-[2px]">
          {/* Precision 4-segment top semantic bar */}
          <div className="grid grid-cols-4 h-[3px] w-full">
            <div style={{ backgroundColor: '#D97706' }} />
            <div style={{ backgroundColor: '#0F766E' }} />
            <div style={{ backgroundColor: '#1D4ED8' }} />
            <div style={{ backgroundColor: '#14191F' }} />
          </div>

          {/* Clean Utility Bar: Geometric Logo + AtlasEMS | EN/FR */}
          <header className="bg-surface border-b border-border-subtle px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AtlasLogo size={24} />
              <span className="font-bold text-sm sm:text-base tracking-tight text-text-primary">
                {t.appName}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div
                className="flex items-center border border-border-strong bg-instrument"
                role="group"
                aria-label="Language switch"
              >
                <button
                  type="button"
                  onClick={() => onSetLang('en')}
                  className={`px-2 py-1 text-[11px] font-semibold tabular-nums-mono ${
                    lang === 'en'
                      ? 'bg-text-primary text-instrument'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onSetLang('fr')}
                  className={`px-2 py-1 text-[11px] font-semibold tabular-nums-mono ${
                    lang === 'fr'
                      ? 'bg-text-primary text-instrument'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  FR
                </button>
              </div>
            </div>
          </header>

          {!showTour ? (
            /* ==================== VISUAL-FIRST LANDING HERO ==================== */
            <div className="p-4 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-[0.88fr_1.12fr] gap-4 sm:gap-8 lg:gap-10 items-center">
              {/* Left Copy Column (strict ~20-word budget, zero paragraphs) */}
              <div className="space-y-3 sm:space-y-5">
                <span className="inline-block bg-surface border border-border-subtle px-2 py-0.5 text-[10px] font-semibold tracking-wider text-text-secondary tabular-nums-mono">
                  {t.welcome.eyebrow}
                </span>

                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-text-primary leading-[1.12]">
                  {t.welcome.headline}
                </h1>

                <p className="text-xs sm:text-sm text-text-secondary">
                  {t.welcome.tagline}
                </p>

                {/* 3 Ultra-Short Pill Badges (no parentheses, no descriptions) */}
                <div className="flex flex-wrap items-center gap-2">
                  {t.welcome.pills.map((pill, idx) => (
                    <span
                      key={pill}
                      className="tabular-nums-mono text-[11px] font-semibold bg-surface border border-border-subtle px-2.5 py-1 text-text-primary"
                      style={{ borderLeftWidth: '3px', borderLeftColor: pillColors[idx] }}
                    >
                      {pill}
                    </span>
                  ))}
                </div>

                {/* Desktop CTA Group (hidden on mobile so CTA renders cleanly under SVG above the fold) */}
                <div className="hidden lg:flex items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={onLaunch}
                    data-launch-scada="true"
                    className="px-5 py-2.5 text-sm font-semibold bg-text-primary text-instrument border border-text-primary hover:opacity-90 inline-flex items-center gap-2 transition-opacity"
                  >
                    <span>{isReturningGuide ? t.welcome.returnCta : t.welcome.launchCta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowTour(true)}
                    className="text-xs font-semibold text-text-secondary hover:text-text-primary underline underline-offset-4"
                  >
                    {t.welcome.quickTour}
                  </button>
                </div>
              </div>

              {/* Right Column: Live Animated Mini IEC 60617 Substation SVG (>= 55% weight) */}
              <div>
                <MiniSubstationSvg />
              </div>

              {/* Mobile / Tablet CTA Group directly beneath SVG (visible above the 844px fold) */}
              <div className="flex lg:hidden flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={onLaunch}
                  data-launch-scada-mobile="true"
                  className="flex-1 min-w-[180px] px-4 py-2.5 text-xs sm:text-sm font-semibold bg-text-primary text-instrument border border-text-primary hover:opacity-90 inline-flex items-center justify-center gap-2"
                >
                  <span>{isReturningGuide ? t.welcome.returnCta : t.welcome.launchCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowTour(true)}
                  className="text-xs font-semibold text-text-secondary hover:text-text-primary underline underline-offset-4 px-1"
                >
                  {t.welcome.quickTour}
                </button>
              </div>
            </div>
          ) : (
            /* ==================== OPTIONAL 15s VISUAL QUICK TOUR ==================== */
            <div className="p-5 sm:p-8 lg:p-10 space-y-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-text-primary">
                    {t.welcome.tourTitle}
                  </h2>
                  <p className="text-[11px] tabular-nums-mono text-text-secondary mt-0.5">
                    {t.welcome.tourTariffLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTour(false)}
                  className="px-3 py-1.5 text-xs font-semibold bg-surface border border-border-strong text-text-primary hover:bg-header-strip inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t.welcome.back}</span>
                </button>
              </div>

              {/* Proportional 24h HC / HP / HPT Color Bar */}
              <div className="space-y-1.5">
                <div className="w-full flex border border-border-strong overflow-hidden">
                  {tariffSegments.map((seg, idx) => (
                    <div
                      key={`${seg.label}-${idx}`}
                      style={{
                        width: `${seg.widthPct}%`,
                        backgroundColor: seg.bg,
                        borderRight: idx < tariffSegments.length - 1 ? '1px solid #8C9AA8' : 'none',
                      }}
                      className="px-1.5 py-3 flex flex-col items-center justify-center text-center min-w-0"
                    >
                      <span className="tabular-nums-mono text-xs font-bold" style={{ color: seg.text }}>
                        {seg.label}
                      </span>
                      <span className="tabular-nums-mono text-[10px] font-medium text-text-primary truncate max-w-full mt-0.5">
                        {seg.rate}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="relative h-4 tabular-nums-mono text-[10px] text-text-secondary select-none">
                  <span className="absolute left-0">00:00</span>
                  <span className="absolute -translate-x-1/2" style={{ left: '29.17%' }}>
                    07:00
                  </span>
                  <span className="absolute -translate-x-1/2" style={{ left: '70.83%' }}>
                    17:00
                  </span>
                  <span className="absolute -translate-x-1/2" style={{ left: '91.67%' }}>
                    22:00
                  </span>
                  <span className="absolute right-0">24:00</span>
                </div>
              </div>

              {/* 3 One-Line Visual Bullets (zero paragraphs) */}
              <ul className="space-y-2.5">
                {t.welcome.tourBullets.map((line, idx) => (
                  <li
                    key={idx}
                    className="bg-surface border border-border-subtle px-3.5 py-2.5 text-xs sm:text-sm font-medium text-text-primary flex items-center gap-3"
                    style={{ borderLeftWidth: '3px', borderLeftColor: bulletColors[idx] }}
                  >
                    <span className="tabular-nums-mono text-xs font-bold text-text-secondary">
                      0{idx + 1}
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-end pt-1">
                <button
                  type="button"
                  onClick={onLaunch}
                  data-launch-scada="true"
                  className="px-5 py-2.5 text-xs sm:text-sm font-semibold bg-text-primary text-instrument border border-text-primary hover:opacity-90 inline-flex items-center gap-2"
                >
                  <span>{isReturningGuide ? t.welcome.returnCta : t.welcome.launchCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <FooterBar t={t} />
    </div>
  );
};
