import React from 'react';
import { SiteConfig, StepTelemetry } from '../../engine/types';
import { Translations } from '../../i18n/translations';

interface SingleLineMobileSvgProps {
  step: StepTelemetry;
  site: SiteConfig;
  t: Translations;
}

// Explicit locked anchor coordinates (viewBox="0 0 380 560")
const GRID_X = 190;
const BUS_Y = 204;
const BUS_X_START = 34;
const BUS_X_END = 346;
const PV_X = 96;
const BESS_X = 284;
const LOAD_X = 190;

const FLOW_THRESHOLD_KW = 0.1;

function computeFlowDurationSec(absPowerKw: number): number {
  const ratio = Math.min(1, absPowerKw / 400);
  return Math.max(0.35, 2.2 - ratio * 1.85);
}

interface MobileBreakerProps {
  x: number;
  yTop: number;
  id: string;
  isOpen: boolean;
  isAlert?: boolean;
}

const MobileIecBreaker: React.FC<MobileBreakerProps> = ({
  x,
  yTop,
  id,
  isOpen,
  isAlert = false,
}) => {
  const yBot = yTop + 30;
  const strokeColor = isOpen ? '#DC2626' : isAlert ? '#CA8A04' : '#14191F';
  const fillColor = isOpen ? '#FEE2E2' : isAlert ? '#FEF9C3' : '#FFFFFF';

  return (
    <g>
      <rect x={x - 11} y={yTop} width={22} height={30} fill={fillColor} stroke={strokeColor} strokeWidth={1.5} />
      <circle cx={x} cy={yTop + 5} r={2.2} fill={strokeColor} />
      <circle cx={x} cy={yBot - 5} r={2.2} fill={strokeColor} />
      {isOpen ? (
        <line x1={x} y1={yBot - 5} x2={x + 8} y2={yTop + 8} stroke="#DC2626" strokeWidth={2} />
      ) : (
        <line x1={x} y1={yTop + 5} x2={x} y2={yBot - 5} stroke={strokeColor} strokeWidth={2} />
      )}
      <text
        x={x + 16}
        y={yTop + 19}
        fill={isOpen ? '#DC2626' : '#14191F'}
        fontSize="13"
        fontWeight="600"
        fontFamily="'IBM Plex Mono', monospace"
      >
        {id}
      </text>
    </g>
  );
};

export const SingleLineMobileSvg: React.FC<SingleLineMobileSvgProps> = ({
  step,
  site,
  t,
}) => {
  const gridAbs = Math.abs(step.gridNetKw);
  const gridActive = !step.isIslanded && gridAbs >= FLOW_THRESHOLD_KW;
  const gridFlowClass = !gridActive
    ? ''
    : step.gridNetKw >= 0
      ? 'scada-flow-active-fwd'
      : 'scada-flow-active-rev';

  const pvActive = step.pvUsedKw >= FLOW_THRESHOLD_KW;
  const bessAbs = Math.abs(step.bessNetKw);
  const bessActive = bessAbs >= FLOW_THRESHOLD_KW;
  const bessFlowClass = !bessActive
    ? ''
    : step.bessNetKw > 0
      ? 'scada-flow-active-fwd'
      : 'scada-flow-active-rev';

  const loadActive = step.loadServedKw >= FLOW_THRESHOLD_KW;
  const isLoadShed = step.loadShedKw > 0.1;

  const gridBadge = step.isIslanded
    ? t.badges.islanded
    : step.gridMode === 'IMPORT'
      ? t.badges.import
      : step.gridMode === 'EXPORT'
        ? t.badges.export
        : t.badges.idle;

  const bessBadge =
    step.bessMode === 'CHARGE'
      ? t.badges.charge
      : step.bessMode === 'DISCHARGE'
        ? t.badges.discharge
        : t.badges.idle;

  const socColor =
    step.socEndPct <= site.socMinPct + 0.05
      ? '#DC2626'
      : step.socEndPct <= 25
        ? '#CA8A04'
        : '#0F766E';

  return (
    <svg
      viewBox="0 0 380 580"
      className="w-full h-auto block select-none bg-instrument"
      role="img"
      aria-label={t.scada.diagramTitle}
    >
      <defs>
        <pattern id="scada-grid-mobile" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#EEF1F5" strokeWidth="1" />
        </pattern>
      </defs>

      <rect x="0" y="0" width="380" height="580" fill="#FFFFFF" />
      <rect x="0" y="0" width="380" height="580" fill="url(#scada-grid-mobile)" />

      {/* ================================================================= */}
      {/* TOP: ONEE 22 kV GRID -> TR-01 -> CB-01 -> BUSBAR                  */}
      {/* ================================================================= */}
      <g>
        <rect
          x="70"
          y="14"
          width="240"
          height="54"
          fill={step.isIslanded ? '#FEE2E2' : '#F5F7F9'}
          stroke={step.isIslanded || step.isOvershoot ? '#DC2626' : '#1D4ED8'}
          strokeWidth={1.5}
        />
        <text
          x={GRID_X}
          y="34"
          textAnchor="middle"
          fill={step.isIslanded ? '#DC2626' : '#1D4ED8'}
          fontSize="13"
          fontWeight="700"
          fontFamily="'Space Grotesk', sans-serif"
        >
          {t.scada.oneeGridLabel} | {gridBadge}
        </text>
        <text
          x={GRID_X}
          y="56"
          textAnchor="middle"
          fill="#14191F"
          fontSize="15"
          fontWeight="600"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {step.gridNetKw > 0.05 ? '+' : ''}
          {step.gridNetKw.toFixed(1)} kW ({step.tariffPeriod})
        </text>

        {/* Feeder Grid -> Transformer -> CB-01 -> Busbar */}
        <line x1={GRID_X} y1={68} x2={GRID_X} y2={92} stroke="#C4CDD6" strokeWidth={4} />
        <line
          x1={GRID_X}
          y1={68}
          x2={GRID_X}
          y2={92}
          stroke={step.isIslanded ? '#DC2626' : gridActive ? '#1D4ED8' : '#8C9AA8'}
          strokeWidth={2.5}
          className={gridFlowClass}
          style={
            gridActive
              ? { animationDuration: `${computeFlowDurationSec(gridAbs)}s` }
              : undefined
          }
        />

        {/* Transformer TR-01 */}
        <circle cx={GRID_X} cy={103} r={11} fill="#FFFFFF" stroke="#14191F" strokeWidth={1.6} />
        <circle cx={GRID_X} cy={117} r={11} fill="none" stroke="#14191F" strokeWidth={1.6} />
        <text
          x={GRID_X - 18}
          y={114}
          textAnchor="end"
          fill="#4B5663"
          fontSize="13"
          fontFamily="'IBM Plex Mono', monospace"
        >
          TR-01
        </text>

        <line x1={GRID_X} y1={128} x2={GRID_X} y2={146} stroke="#C4CDD6" strokeWidth={4} />
        <line
          x1={GRID_X}
          y1={128}
          x2={GRID_X}
          y2={146}
          stroke={step.isIslanded ? '#DC2626' : gridActive ? '#1D4ED8' : '#8C9AA8'}
          strokeWidth={2.5}
          className={gridFlowClass}
          style={
            gridActive
              ? { animationDuration: `${computeFlowDurationSec(gridAbs)}s` }
              : undefined
          }
        />

        <MobileIecBreaker
          x={GRID_X}
          yTop={146}
          id="CB-01"
          isOpen={step.isIslanded}
          isAlert={step.isOvershoot}
        />

        <line x1={GRID_X} y1={176} x2={GRID_X} y2={BUS_Y} stroke="#C4CDD6" strokeWidth={4} />
        <line
          x1={GRID_X}
          y1={176}
          x2={GRID_X}
          y2={BUS_Y}
          stroke={step.isIslanded ? '#8C9AA8' : gridActive ? '#1D4ED8' : '#8C9AA8'}
          strokeWidth={2.5}
          className={gridFlowClass}
          style={
            gridActive
              ? { animationDuration: `${computeFlowDurationSec(gridAbs)}s` }
              : undefined
          }
        />
      </g>

      {/* ================================================================= */}
      {/* CENTER: 400 V AC MAIN BUSBAR                                      */}
      {/* ================================================================= */}
      <g>
        <line x1={BUS_X_START} y1={BUS_Y} x2={BUS_X_END} y2={BUS_Y} stroke="#14191F" strokeWidth={6} />
        <circle cx={GRID_X} cy={BUS_Y} r={4.5} fill="#14191F" />
        <circle cx={PV_X} cy={BUS_Y} r={4.5} fill="#14191F" />
        <circle cx={BESS_X} cy={BUS_Y} r={4.5} fill="#14191F" />
        <text
          x={BUS_X_START}
          y={BUS_Y - 10}
          fill="#14191F"
          fontSize="13"
          fontWeight="700"
          fontFamily="'Space Grotesk', sans-serif"
        >
          400 V AC BUS
        </text>
        <text
          x={BUS_X_END}
          y={BUS_Y - 10}
          textAnchor="end"
          fill="#4B5663"
          fontSize="13"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {step.timeLabel}
        </text>
      </g>

      {/* ================================================================= */}
      {/* MIDDLE LEFT: PV ARRAY -> INV-01 -> CB-02 -> BUSBAR                */}
      {/* ================================================================= */}
      <g>
        <line x1={PV_X} y1={304} x2={PV_X} y2={BUS_Y} stroke="#C4CDD6" strokeWidth={4} />
        <line
          x1={PV_X}
          y1={304}
          x2={PV_X}
          y2={BUS_Y}
          stroke={pvActive ? '#D97706' : '#8C9AA8'}
          strokeWidth={2.5}
          className={pvActive ? 'scada-flow-active-fwd' : ''}
          style={
            pvActive
              ? { animationDuration: `${computeFlowDurationSec(step.pvUsedKw)}s` }
              : undefined
          }
        />

        <MobileIecBreaker
          x={PV_X}
          yTop={224}
          id="CB-02"
          isOpen={step.isPvAntiIslandingTrip}
          isAlert={step.activeFaults.includes('pv_string_fault') || step.activeFaults.includes('inverter_derating')}
        />

        {/* Compact Inverter Converter Tag INV-01 */}
        <rect
          x={PV_X - 36}
          y={268}
          width={72}
          height={22}
          fill="#FFFFFF"
          stroke={step.activeFaults.includes('inverter_derating') ? '#CA8A04' : '#D97706'}
          strokeWidth={1.4}
        />
        <text
          x={PV_X}
          y={283}
          textAnchor="middle"
          fill="#14191F"
          fontSize="11.5"
          fontWeight="600"
          fontFamily="'IBM Plex Mono', monospace"
        >
          INV-01
        </text>

        {/* PV Card */}
        <rect x="18" y="304" width="152" height="92" fill="#F5F7F9" stroke="#D97706" strokeWidth={1.5} />
        <rect x="18" y="304" width="152" height="22" fill="#FEF3C7" stroke="#D97706" strokeWidth={1} />
        <text x="94" y="320" textAnchor="middle" fill="#92400E" fontSize="13" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
          SOLAR PV
        </text>
        <text x="94" y="348" textAnchor="middle" fill="#14191F" fontSize="16" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
          {step.pvUsedKw.toFixed(1)} kW
        </text>
        <text x="94" y="368" textAnchor="middle" fill="#4B5663" fontSize="13" fontFamily="'IBM Plex Mono', monospace">
          {step.effectiveIrradianceWm2.toFixed(0)} W/m²
        </text>
        <text
          x="94"
          y="388"
          textAnchor="middle"
          fill={step.pvCurtailedKw > 0.1 ? '#7E22CE' : '#4B5663'}
          fontSize="13"
          fontFamily="'IBM Plex Mono', monospace"
        >
          Curt: {step.pvCurtailedKw.toFixed(1)} kW
        </text>
      </g>

      {/* ================================================================= */}
      {/* MIDDLE RIGHT: BESS -> PCS-01 -> CB-03 -> BUSBAR                   */}
      {/* ================================================================= */}
      <g>
        <line x1={BESS_X} y1={304} x2={BESS_X} y2={BUS_Y} stroke="#C4CDD6" strokeWidth={4} />
        <line
          x1={BESS_X}
          y1={304}
          x2={BESS_X}
          y2={BUS_Y}
          stroke={bessActive ? '#0F766E' : '#8C9AA8'}
          strokeWidth={2.5}
          className={bessFlowClass}
          style={
            bessActive
              ? { animationDuration: `${computeFlowDurationSec(bessAbs)}s` }
              : undefined
          }
        />

        <MobileIecBreaker
          x={BESS_X}
          yTop={224}
          id="CB-03"
          isOpen={site.bessCapacityKwh <= 0 || site.bessMaxPowerKw <= 0}
          isAlert={step.socEndPct <= site.socMinPct + 0.05}
        />

        {/* Compact Bidirectional Converter Tag PCS-01 */}
        <rect
          x={BESS_X - 36}
          y={268}
          width={72}
          height={22}
          fill="#FFFFFF"
          stroke="#0F766E"
          strokeWidth={1.4}
        />
        <text
          x={BESS_X}
          y={283}
          textAnchor="middle"
          fill="#14191F"
          fontSize="11.5"
          fontWeight="600"
          fontFamily="'IBM Plex Mono', monospace"
        >
          PCS-01
        </text>

        {/* BESS Card */}
        <rect x="210" y="304" width="152" height="92" fill="#F5F7F9" stroke="#0F766E" strokeWidth={1.5} />
        <rect x="210" y="304" width="152" height="22" fill="#CCFBF1" stroke="#0F766E" strokeWidth={1} />
        <text x="286" y="320" textAnchor="middle" fill="#115E59" fontSize="13" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
          BESS | {bessBadge}
        </text>
        <text x="286" y="348" textAnchor="middle" fill="#14191F" fontSize="16" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
          {step.bessNetKw > 0.05 ? '+' : ''}
          {step.bessNetKw.toFixed(1)} kW
        </text>
        <text x="286" y="370" textAnchor="middle" fill={socColor} fontSize="14" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
          SoC {step.socEndPct.toFixed(1)}%
        </text>
        <text x="286" y="388" textAnchor="middle" fill="#4B5663" fontSize="13" fontFamily="'IBM Plex Mono', monospace">
          EFC {step.cumulativeEfc.toFixed(2)}
        </text>
      </g>

      {/* ================================================================= */}
      {/* BOTTOM CENTER: BUSBAR CENTER DROP -> CB-04 -> INDUSTRIAL LOAD     */}
      {/* ================================================================= */}
      <g>
        <line x1={LOAD_X} y1={BUS_Y} x2={LOAD_X} y2={474} stroke="#C4CDD6" strokeWidth={4} />
        <line
          x1={LOAD_X}
          y1={BUS_Y}
          x2={LOAD_X}
          y2={474}
          stroke={isLoadShed ? '#DC2626' : loadActive ? '#14191F' : '#8C9AA8'}
          strokeWidth={2.5}
          className={loadActive ? 'scada-flow-active-fwd' : ''}
          style={
            loadActive
              ? { animationDuration: `${computeFlowDurationSec(step.loadServedKw)}s` }
              : undefined
          }
        />

        <MobileIecBreaker
          x={LOAD_X}
          yTop={422}
          id="CB-04"
          isOpen={false}
          isAlert={isLoadShed}
        />

        <rect
          x="52"
          y="474"
          width="276"
          height="88"
          fill={isLoadShed ? '#FEE2E2' : '#F5F7F9'}
          stroke={isLoadShed ? '#DC2626' : '#14191F'}
          strokeWidth={1.6}
        />
        <rect
          x="52"
          y="474"
          width="276"
          height="22"
          fill={isLoadShed ? '#FECACA' : '#DCE2E8'}
          stroke={isLoadShed ? '#DC2626' : '#14191F'}
          strokeWidth={1}
        />
        <text
          x={LOAD_X}
          y="490"
          textAnchor="middle"
          fill="#14191F"
          fontSize="13"
          fontWeight="700"
          fontFamily="'Space Grotesk', sans-serif"
        >
          {t.scada.industrialLoadLabel} | {isLoadShed ? t.badges.shedding : t.badges.normal}
        </text>
        <text
          x={LOAD_X}
          y="520"
          textAnchor="middle"
          fill="#14191F"
          fontSize="17"
          fontWeight="600"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {step.loadServedKw.toFixed(1)} kW
        </text>
        <text
          x={LOAD_X}
          y="544"
          textAnchor="middle"
          fill={isLoadShed ? '#DC2626' : '#4B5663'}
          fontSize="13"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {isLoadShed
            ? `${t.kpi.loadShed}: ${step.loadShedKw.toFixed(1)} kW`
            : `Dem: ${step.loadDemandKw.toFixed(1)} kW | ${(step.loadServedKw / site.powerFactor).toFixed(0)} kVA`}
        </text>
      </g>
    </svg>
  );
};
