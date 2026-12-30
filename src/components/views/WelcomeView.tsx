import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  ZapOff,
} from 'lucide-react';
import { Language, Translations } from '../../i18n/translations';
import { FooterBar } from '../layout/FooterBar';

interface WelcomeViewProps {
  lang: Language;
  onSetLang: (lang: Language) => void;
  onLaunch: () => void;
  isReturningGuide: boolean;
  t: Translations;
}

type WelcomeStep = 1 | 2 | 3;

// Explicit locked anchor coordinates for Animated Mini IEC 60617 Substation SVG (viewBox="0 0 420 300")
const MINI_GRID_X = 210;
const MINI_BUS_Y = 134;
const MINI_PV_X = 76;
const MINI_BESS_X = 210;
const MINI_LOAD_X = 344;

const MiniSubstationSvg: React.FC<{ caption: string }> = ({ caption }) => {
  return (
    <div className="bg-instrument border border-border-subtle">
      <svg
        viewBox="0 0 420 300"
        className="w-full h-auto block select-none bg-instrument"
        role="img"
        aria-label="IEC 60617 Substation Preview at 11:30 midday peak solar"
      >
        <defs>
          <pattern id="welcome-draft-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#EEF1F5" strokeWidth="1" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="420" height="300" fill="#FFFFFF" />
        <rect x="0" y="0" width="420" height="274" fill="url(#welcome-draft-grid)" />

        {/* TOP: ONEE 22 kV GRID -> TR-01 -> CB-01 -> BUSBAR (IDLE 0.0 kW) */}
        <g>
          <rect x="148" y="10" width="124" height="24" fill="#F5F7F9" stroke="#1D4ED8" strokeWidth="1.4" />
          <text
            x={MINI_GRID_X}
            y="26"
            textAnchor="middle"
            fill="#1D4ED8"
            fontSize="10"
            fontWeight="700"
            fontFamily="'Space Grotesk', sans-serif"
          >
            ONEE 22 kV
          </text>

          {/* Idle neutral conductor (no animation when |P| < 0.1 kW) */}
          <line x1={MINI_GRID_X} y1="34" x2={MINI_GRID_X} y2="48" stroke="#8C9AA8" strokeWidth="2.2" />

          {/* IEC 60617 Two-Winding Transformer */}
          <circle cx={MINI_GRID_X} cy="56" r="9" fill="#FFFFFF" stroke="#14191F" strokeWidth="1.5" />
          <circle cx={MINI_GRID_X} cy="68" r="9" fill="none" stroke="#14191F" strokeWidth="1.5" />
          <text
            x="194"
            y="65"
            textAnchor="end"
            fill="#4B5663"
            fontSize="9"
            fontWeight="600"
            fontFamily="'IBM Plex Mono', monospace"
          >
            TR-01
          </text>

          <line x1={MINI_GRID_X} y1="77" x2={MINI_GRID_X} y2="88" stroke="#8C9AA8" strokeWidth="2.2" />

          {/* IEC Breaker CB-01 CLOSED */}
          <rect x="201" y="88" width="18" height="24" fill="#FFFFFF" stroke="#14191F" strokeWidth="1.4" />
          <circle cx={MINI_GRID_X} cy="93" r="1.8" fill="#14191F" />
          <circle cx={MINI_GRID_X} cy="107" r="1.8" fill="#14191F" />
          <line x1={MINI_GRID_X} y1="93" x2={MINI_GRID_X} y2="107" stroke="#14191F" strokeWidth="1.8" />
          <text
            x="194"
            y="99"
            textAnchor="end"
            fill="#14191F"
            fontSize="9"
            fontWeight="600"
            fontFamily="'IBM Plex Mono', monospace"
          >
            CB-01
          </text>
          <text
            x="194"
            y="110"
            textAnchor="end"
            fill="#15803D"
            fontSize="8.5"
            fontWeight="600"
            fontFamily="'IBM Plex Mono', monospace"
          >
            CLOSED
          </text>

          <line x1={MINI_GRID_X} y1="112" x2={MINI_GRID_X} y2={MINI_BUS_Y} stroke="#8C9AA8" strokeWidth="2.2" />

          {/* Grid Status Readout Card (right of feeder: x=244..404, y=46..98) */}
          <rect x="244" y="46" width="160" height="52" fill="#F5F7F9" stroke="#C4CDD6" strokeWidth="1" />
          <rect x="244" y="46" width="160" height="16" fill="#DCE2E8" stroke="#C4CDD6" strokeWidth="1" />
          <text x="252" y="57.5" fill="#14191F" fontSize="8.5" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
            11:30 | HP TARIFF
          </text>
          <text x="396" y="57.5" textAnchor="end" fill="#4B5663" fontSize="8.5" fontWeight="700" fontFamily="'IBM Plex Mono', monospace">
            IDLE
          </text>
          <text x="252" y="79" fill="#14191F" fontSize="13" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            0.0 kW
          </text>
          <text x="252" y="92" fill="#15803D" fontSize="8.5" fontFamily="'IBM Plex Mono', monospace">
            LIMIT ≤ 350 kW
          </text>
        </g>

        {/* CENTER: 400 V AC MAIN BUSBAR */}
        <g>
          <line x1="24" y1={MINI_BUS_Y} x2="396" y2={MINI_BUS_Y} stroke="#14191F" strokeWidth="5" />
          <circle cx={MINI_PV_X} cy={MINI_BUS_Y} r="4" fill="#14191F" />
          <circle cx={MINI_BESS_X} cy={MINI_BUS_Y} r="4" fill="#14191F" />
          <circle cx={MINI_LOAD_X} cy={MINI_BUS_Y} r="4" fill="#14191F" />
          <text
            x="26"
            y="125"
            fill="#14191F"
            fontSize="9.5"
            fontWeight="700"
            fontFamily="'Space Grotesk', sans-serif"
          >
            400 V AC BUS
          </text>
          <text
            x="394"
            y="125"
            textAnchor="end"
            fill="#4B5663"
            fontSize="9"
            fontFamily="'IBM Plex Mono', monospace"
          >
            50 Hz | PF 0.90
          </text>
        </g>

        {/* BOTTOM-LEFT: PV 500 kWp (368 kW feeding UP into busbar) */}
        <g>
          <line x1={MINI_PV_X} y1="184" x2={MINI_PV_X} y2={MINI_BUS_Y} stroke="#C4CDD6" strokeWidth="3.5" />
          <line
            x1={MINI_PV_X}
            y1="184"
            x2={MINI_PV_X}
            y2={MINI_BUS_Y}
            stroke="#D97706"
            strokeWidth="2.2"
            className="scada-flow-active-fwd"
            style={{ animationDuration: '0.75s' }}
          />
          <polygon points={`${MINI_PV_X - 4},162 ${MINI_PV_X + 4},162 ${MINI_PV_X},154`} fill="#D97706" />

          <rect x="16" y="184" width="120" height="78" fill="#F5F7F9" stroke="#D97706" strokeWidth="1.4" />
          <rect x="16" y="184" width="120" height="18" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />
          <text x="76" y="196.5" textAnchor="middle" fill="#92400E" fontSize="9" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
            PV 500 kWp
          </text>
          <text x="76" y="222" textAnchor="middle" fill="#14191F" fontSize="14.5" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            368 kW
          </text>
          <text x="76" y="239" textAnchor="middle" fill="#D97706" fontSize="9" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            GEN | PR 79.0%
          </text>
          <text x="76" y="253" textAnchor="middle" fill="#4B5663" fontSize="8.5" fontFamily="'IBM Plex Mono', monospace">
            956 W/m² | 55 °C
          </text>
        </g>

        {/* BOTTOM-CENTER: BESS 400 kWh (-156 kW CHARGE flowing DOWN into battery) */}
        <g>
          <line x1={MINI_BESS_X} y1="184" x2={MINI_BESS_X} y2={MINI_BUS_Y} stroke="#C4CDD6" strokeWidth="3.5" />
          <line
            x1={MINI_BESS_X}
            y1="184"
            x2={MINI_BESS_X}
            y2={MINI_BUS_Y}
            stroke="#0F766E"
            strokeWidth="2.2"
            className="scada-flow-active-rev"
            style={{ animationDuration: '1.15s' }}
          />
          <polygon points={`${MINI_BESS_X - 4},154 ${MINI_BESS_X + 4},154 ${MINI_BESS_X},162`} fill="#0F766E" />

          <rect x="150" y="184" width="120" height="78" fill="#F5F7F9" stroke="#0F766E" strokeWidth="1.4" />
          <rect x="150" y="184" width="120" height="18" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1" />
          <text x="210" y="196.5" textAnchor="middle" fill="#115E59" fontSize="9" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
            BESS 400 kWh
          </text>
          <text x="210" y="220" textAnchor="middle" fill="#14191F" fontSize="14.5" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            -156 kW
          </text>
          <text x="210" y="236" textAnchor="middle" fill="#0F766E" fontSize="9" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            CHARGE | 89.5%
          </text>
          {/* Mini 10-segment SoC bar (9 lit teal, 1 unlit) */}
          <rect x="168" y="244" width="84" height="10" fill="#FFFFFF" stroke="#8C9AA8" strokeWidth="1" />
          {Array.from({ length: 10 }, (_, idx) => (
            <rect
              key={idx}
              x={170 + idx * 8}
              y="246"
              width="6"
              height="6"
              fill={idx < 9 ? '#0F766E' : '#DCE2E8'}
            />
          ))}
        </g>

        {/* BOTTOM-RIGHT: PLANT LOAD (212 kW drawing DOWN from busbar) */}
        <g>
          <line x1={MINI_LOAD_X} y1={MINI_BUS_Y} x2={MINI_LOAD_X} y2="184" stroke="#C4CDD6" strokeWidth="3.5" />
          <line
            x1={MINI_LOAD_X}
            y1={MINI_BUS_Y}
            x2={MINI_LOAD_X}
            y2="184"
            stroke="#14191F"
            strokeWidth="2.2"
            className="scada-flow-active-fwd"
            style={{ animationDuration: '0.95s' }}
          />
          <polygon points={`${MINI_LOAD_X - 4},154 ${MINI_LOAD_X + 4},154 ${MINI_LOAD_X},162`} fill="#14191F" />

          <rect x="284" y="184" width="120" height="78" fill="#F5F7F9" stroke="#14191F" strokeWidth="1.4" />
          <rect x="284" y="184" width="120" height="18" fill="#DCE2E8" stroke="#14191F" strokeWidth="1" />
          <text x="344" y="196.5" textAnchor="middle" fill="#14191F" fontSize="9" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
            PLANT LOAD
          </text>
          <text x="344" y="222" textAnchor="middle" fill="#14191F" fontSize="14.5" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            212 kW
          </text>
          <text x="344" y="239" textAnchor="middle" fill="#15803D" fontSize="9" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
            NORMAL | 0 SHED
          </text>
          <text x="344" y="253" textAnchor="middle" fill="#4B5663" fontSize="8.5" fontFamily="'IBM Plex Mono', monospace">
            236 kVA | 3~ 400 V
          </text>
        </g>

        {/* BOTTOM MICRO-CAPTION STRIP */}
        <rect x="0" y="274" width="420" height="26" fill="#F5F7F9" />
        <line x1="0" y1="274" x2="420" y2="274" stroke="#C4CDD6" strokeWidth="1" />
        <text
          x="210"
          y="290.5"
          textAnchor="middle"
          fill="#4B5663"
          fontSize="9"
          fontWeight="600"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {caption}
        </text>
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
  const [step, setStep] = useState<WelcomeStep>(1);

  // Desktop keyboard navigation (ArrowRight / ArrowLeft)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setStep((prev) => (prev < 3 ? ((prev + 1) as WelcomeStep) : prev));
      } else if (e.key === 'ArrowLeft') {
        setStep((prev) => (prev > 1 ? ((prev - 1) as WelcomeStep) : prev));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const strategyAccents = ['#D97706', '#1D4ED8', '#0F766E'];
  const demoIcons = [ZapOff, Activity, BarChart3];

  const tariffSegments = [
    {
      label: 'HC',
      window: '00:00-07:00',
      rate: '0.7131 MAD',
      widthPct: (7 / 24) * 100,
      bg: '#DBEAFE',
      border: '#1D4ED8',
      text: '#1E40AF',
    },
    {
      label: 'HP',
      window: '07:00-17:00',
      rate: '0.9736 MAD',
      widthPct: (10 / 24) * 100,
      bg: '#FEF3C7',
      border: '#D97706',
      text: '#92400E',
    },
    {
      label: 'HPT',
      window: '17:00-22:00',
      rate: '1.3645 MAD',
      widthPct: (5 / 24) * 100,
      bg: '#FEE2E2',
      border: '#DC2626',
      text: '#991B1B',
    },
    {
      label: 'HC',
      window: '22:00-24:00',
      rate: '0.7131',
      widthPct: (2 / 24) * 100,
      bg: '#DBEAFE',
      border: '#1D4ED8',
      text: '#1E40AF',
    },
  ];

  return (
    <div className="min-h-screen bg-canvas text-text-primary flex flex-col relative">
      {/* Ultra-subtle 24px #DCE2E8 architectural drafting grid (pure SVG pattern, zero gradients) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full z-0"
      >
        <defs>
          <pattern id="welcome-canvas-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#DCE2E8" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#welcome-canvas-grid)" />
      </svg>

      {/* Main Centered Architectural Briefing Frame */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-3 py-5 sm:px-6 sm:py-8">
        <div className="max-w-5xl w-full bg-instrument border border-border-subtle rounded-[2px]">
          {/* Top 3px 4-segment precision semantic accent strip */}
          <div className="grid grid-cols-4 h-[3px] w-full">
            <div style={{ backgroundColor: '#D97706' }} />
            <div style={{ backgroundColor: '#0F766E' }} />
            <div style={{ backgroundColor: '#1D4ED8' }} />
            <div style={{ backgroundColor: '#14191F' }} />
          </div>

          {/* Card Top Utility Bar */}
          <header className="bg-surface border-b border-border-subtle px-3.5 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
            {/* Left: Brand mark */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-6 h-6 bg-text-primary text-instrument flex items-center justify-center font-bold text-xs tracking-tight border border-text-primary">
                AE
              </div>
              <span className="font-bold text-sm sm:text-base tracking-tight text-text-primary">
                {t.appName}
              </span>
              <span className="hidden sm:inline text-border-strong">|</span>
              <span className="hidden sm:inline text-xs font-medium text-text-secondary tabular-nums-mono">
                {t.welcome.subtitle}
              </span>
            </div>

            {/* Center: Clickable 1-2-3 Step Indicator */}
            <nav aria-label="Welcome briefing steps" className="flex items-center gap-1.5">
              {([1, 2, 3] as const).map((num, idx) => {
                const isActive = step === num;
                const isDone = step > num;
                return (
                  <React.Fragment key={num}>
                    <button
                      type="button"
                      onClick={() => setStep(num)}
                      data-welcome-step={num}
                      aria-current={isActive ? 'step' : undefined}
                      className={`w-7 h-7 tabular-nums-mono text-xs font-semibold border flex items-center justify-center transition-colors ${
                        isActive
                          ? 'bg-text-primary text-instrument border-text-primary'
                          : isDone
                            ? 'bg-[#CCFBF1]/50 text-bess border-bess'
                            : 'bg-instrument text-text-secondary border-border-subtle hover:border-border-strong'
                      }`}
                    >
                      {isDone ? <Check className="w-3.5 h-3.5" /> : num}
                    </button>
                    {idx < 2 && <span className="w-5 sm:w-8 h-[1px] bg-border-subtle" />}
                  </React.Fragment>
                );
              })}
            </nav>

            {/* Right: EN|FR Toggle + Skip/Return to Simulator */}
            <div className="flex items-center gap-2 shrink-0">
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

              <button
                type="button"
                onClick={onLaunch}
                className="text-xs font-semibold text-text-secondary hover:text-text-primary px-2 py-1 border border-border-subtle bg-instrument hover:border-border-strong transition-colors"
              >
                {isReturningGuide ? t.welcome.returnToSimulator : t.welcome.skipToSimulator}
              </button>
            </div>
          </header>

          {/* ==================== STEP 1 OF 3 ==================== */}
          {step === 1 && (
            <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6 items-center">
              <div className="space-y-4">
                <div className="inline-block bg-surface border border-border-subtle px-2.5 py-1 text-[10.5px] font-semibold tracking-wider text-text-secondary tabular-nums-mono">
                  {t.welcome.step1.eyebrow}
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary leading-tight">
                  {t.welcome.step1.headline}
                </h1>

                <p className="text-sm text-text-secondary leading-relaxed">
                  {t.welcome.step1.description}
                </p>

                {/* 4 Crisp Technical Spec Chips */}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  {t.welcome.step1.chips.map((chip, idx) => {
                    const topColors = ['#D97706', '#0F766E', '#1D4ED8', '#14191F'];
                    return (
                      <div
                        key={chip.value}
                        className="bg-surface border border-border-subtle px-3 py-2"
                        style={{ borderLeftWidth: '3px', borderLeftColor: topColors[idx] }}
                      >
                        <div className="tabular-nums-mono text-xs sm:text-sm font-semibold text-text-primary">
                          {chip.value}
                        </div>
                        <div className="text-[11px] text-text-secondary mt-0.5">{chip.sub}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Animated Mini IEC 60617 Substation Preview SVG */}
              <div>
                <MiniSubstationSvg caption={t.welcome.step1.svgCaption} />
              </div>
            </div>
          )}

          {/* ==================== STEP 2 OF 3 ==================== */}
          {step === 2 && (
            <div className="p-5 sm:p-8 space-y-6">
              <div>
                <span className="tabular-nums-mono text-[10.5px] font-semibold tracking-wider text-text-secondary uppercase">
                  {t.welcome.stepOf} 2 / 3
                </span>
                <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
                  {t.welcome.step2.title}
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-text-secondary">
                  {t.welcome.step2.subtitle}
                </p>
              </div>

              {/* 3 Equal Precision Strategy Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {t.welcome.step2.cards.map((card, idx) => (
                  <div
                    key={card.name}
                    className="bg-surface border border-border-subtle flex flex-col justify-between"
                    style={{ borderTopWidth: '3px', borderTopColor: strategyAccents[idx] }}
                  >
                    <div className="p-4 space-y-2.5">
                      <h2 className="text-sm font-bold text-text-primary">{card.name}</h2>
                      <div className="inline-block tabular-nums-mono text-[11px] font-semibold bg-instrument border border-border-subtle px-2 py-0.5 text-text-primary">
                        {card.metric}
                      </div>
                      <p className="text-xs text-text-secondary leading-relaxed">{card.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Proportional 24-Hour ONEE MT Tariff Strip */}
              <div className="bg-surface border border-border-subtle p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-text-primary">
                    {t.welcome.step2.tariffTitle}
                  </h3>
                  <span className="tabular-nums-mono text-[10.5px] text-text-secondary">
                    00:00 - 24:00 (24h)
                  </span>
                </div>

                {/* Proportional horizontal bar */}
                <div className="w-full flex border border-border-strong overflow-hidden">
                  {tariffSegments.map((seg, idx) => (
                    <div
                      key={`${seg.label}-${idx}`}
                      style={{
                        width: `${seg.widthPct}%`,
                        backgroundColor: seg.bg,
                        borderRight: idx < tariffSegments.length - 1 ? '1px solid #8C9AA8' : 'none',
                      }}
                      className="px-1.5 py-2.5 flex flex-col items-center justify-center text-center min-w-0"
                    >
                      <span
                        className="tabular-nums-mono text-xs font-bold leading-tight"
                        style={{ color: seg.text }}
                      >
                        {seg.label}
                      </span>
                      <span className="tabular-nums-mono text-[10px] font-medium text-text-primary truncate max-w-full mt-0.5">
                        {seg.rate}
                      </span>
                      <span className="hidden sm:inline tabular-nums-mono text-[9.5px] text-text-secondary mt-0.5">
                        {seg.window}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Hour tick ruler */}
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

                <p className="text-[11px] tabular-nums-mono text-text-secondary border-t border-border-subtle pt-2">
                  {t.welcome.step2.tariffCaption}
                </p>
              </div>
            </div>
          )}

          {/* ==================== STEP 3 OF 3 ==================== */}
          {step === 3 && (
            <div className="p-5 sm:p-8 space-y-6">
              <div>
                <span className="tabular-nums-mono text-[10.5px] font-semibold tracking-wider text-text-secondary uppercase">
                  {t.welcome.stepOf} 3 / 3
                </span>
                <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
                  {t.welcome.step3.title}
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-text-secondary">
                  {t.welcome.step3.subtitle}
                </p>
              </div>

              {/* 3 Concrete Interactive Demo Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {t.welcome.step3.cards.map((card, idx) => {
                  const Icon = demoIcons[idx];
                  const accentColors = ['#DC2626', '#D97706', '#0F766E'];
                  return (
                    <div
                      key={card.code}
                      className="bg-surface border border-border-subtle p-4 flex flex-col gap-3"
                      style={{ borderTopWidth: '3px', borderTopColor: accentColors[idx] }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="tabular-nums-mono text-xs font-bold px-2 py-0.5 bg-instrument border border-border-strong text-text-primary">
                          {card.code}
                        </span>
                        <Icon className="w-4 h-4 text-text-secondary" />
                      </div>
                      <h2 className="text-sm font-bold text-text-primary">{card.title}</h2>
                      <p className="text-xs text-text-secondary leading-relaxed">{card.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom Action Bar of Welcome Card */}
          <div className="bg-surface border-t border-border-subtle px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
            {step === 1 ? (
              <>
                <button
                  type="button"
                  onClick={onLaunch}
                  className="px-3.5 py-2 text-xs font-semibold bg-instrument border border-border-strong text-text-primary hover:bg-header-strip transition-colors"
                >
                  {isReturningGuide ? t.welcome.returnToSimulator : t.welcome.launchNow}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 text-xs font-semibold bg-text-primary text-instrument border border-text-primary hover:opacity-90 inline-flex items-center gap-1.5 transition-opacity"
                >
                  <span>{t.welcome.nextStrategies}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            ) : step === 2 ? (
              <>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-3.5 py-2 text-xs font-semibold bg-instrument border border-border-strong text-text-primary hover:bg-header-strip inline-flex items-center gap-1.5 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t.welcome.back}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-4 py-2 text-xs font-semibold bg-text-primary text-instrument border border-text-primary hover:opacity-90 inline-flex items-center gap-1.5 transition-opacity"
                >
                  <span>{t.welcome.nextWalkthrough}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-3.5 py-2 text-xs font-semibold bg-instrument border border-border-strong text-text-primary hover:bg-header-strip inline-flex items-center gap-1.5 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t.welcome.back}</span>
                </button>
                <button
                  type="button"
                  onClick={onLaunch}
                  data-launch-scada="true"
                  className="px-5 py-2 text-xs sm:text-sm font-semibold bg-text-primary text-instrument border border-text-primary hover:opacity-90 inline-flex items-center gap-2 transition-opacity"
                >
                  <span className="w-[6px] h-[6px] rounded-full bg-bess shrink-0" />
                  <span>{t.welcome.launchConsole}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </main>

      <FooterBar t={t} />
    </div>
  );
};
