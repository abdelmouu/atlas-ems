import React from 'react';
import { SiteConfig, StepTelemetry } from '../../engine/types';
import { Translations } from '../../i18n/translations';

interface SingleLineDesktopSvgProps {
  step: StepTelemetry;
  site: SiteConfig;
  t: Translations;
}

// Explicit locked anchor coordinates (viewBox="0 0 960 440")
const BUS_Y = 228;
const BUS_X_START = 110;
const BUS_X_END = 850;

const GRID_X = 480;
const PV_X = 210;
const BESS_X = 480;
const LOAD_X = 750;

const FLOW_THRESHOLD_KW = 0.1;

function computeFlowDurationSec(absPowerKw: number): number {
  const ratio = Math.min(1, absPowerKw / 400);
  return Math.max(0.35, 2.2 - ratio * 1.85);
}

interface BreakerSvgProps {
  x: number;
  yTop: number;
  id: string;
  labelSide: 'left' | 'right';
  isOpen: boolean;
  isAlert?: boolean;
  stateLabel: string;
}

const IecBreaker: React.FC<BreakerSvgProps> = ({
  x,
  yTop,
  id,
  labelSide,
  isOpen,
  isAlert = false,
  stateLabel,
}) => {
  const yBot = yTop + 34;
  const strokeColor = isOpen ? '#DC2626' : isAlert ? '#CA8A04' : '#14191F';
  const fillColor = isOpen ? '#FEE2E2' : isAlert ? '#FEF9C3' : '#FFFFFF';
  const textX = labelSide === 'left' ? x - 20 : x + 20;
  const textAnchor = labelSide === 'left' ? 'end' : 'start';

  return (
    <g>
      {/* Breaker enclosure frame */}
      <rect
        x={x - 13}
        y={yTop}
        width={26}
        height={34}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth={1.5}
      />
      {/* Top & bottom IEC terminal contacts */}
      <circle cx={x} cy={yTop + 5} r={2.5} fill={strokeColor} />
      <circle cx={x} cy={yBot - 5} r={2.5} fill={strokeColor} />
      {/* Physical switching blade (IEC 60617): straight closed or pivoted open */}
      {isOpen ? (
        <>
          <line
            x1={x}
            y1={yBot - 5}
            x2={x + 9}
            y2={yTop + 9}
            stroke="#DC2626"
            strokeWidth={2.2}
          />
          {/* Crossed X trip indicator at upper contact */}
          <line x1={x - 3} y1={yTop + 2} x2={x + 3} y2={yTop + 8} stroke="#DC2626" strokeWidth={1.2} />
          <line x1={x + 3} y1={yTop + 2} x2={x - 3} y2={yTop + 8} stroke="#DC2626" strokeWidth={1.2} />
        </>
      ) : (
        <line
          x1={x}
          y1={yTop + 5}
          x2={x}
          y2={yBot - 5}
          stroke={strokeColor}
          strokeWidth={2.2}
        />
      )}
      <text
        x={textX}
        y={yTop + 14}
        textAnchor={textAnchor}
        fill="#14191F"
        fontSize="11"
        fontWeight="600"
        fontFamily="'IBM Plex Mono', monospace"
      >
        {id}
      </text>
      <text
        x={textX}
        y={yTop + 27}
        textAnchor={textAnchor}
        fill={isOpen ? '#DC2626' : isAlert ? '#CA8A04' : '#15803D'}
        fontSize="9.5"
        fontWeight="600"
        fontFamily="'IBM Plex Mono', monospace"
      >
        {stateLabel}
      </text>
    </g>
  );
};

interface FlowArrowProps {
  x: number;
  y: number;
  direction: 'up' | 'down';
  color: string;
  visible: boolean;
}

const FlowChevron: React.FC<FlowArrowProps> = ({ x, y, direction, color, visible }) => {
  if (!visible) return null;
  const points =
    direction === 'down'
      ? `${x - 5},${y - 4} ${x + 5},${y - 4} ${x},${y + 5}`
      : `${x - 5},${y + 4} ${x + 5},${y + 4} ${x},${y - 5}`;
  return <polygon points={points} fill={color} />;
};

export const SingleLineDesktopSvg: React.FC<SingleLineDesktopSvgProps> = ({
  step,
  site,
  t,
}) => {
  // Flow activation & directions (strictly halt when |P| < 0.1 kW)
  const gridAbs = Math.abs(step.gridNetKw);
  const gridActive = !step.isIslanded && gridAbs >= FLOW_THRESHOLD_KW;
  const gridDir: 'down' | 'up' = step.gridNetKw >= 0 ? 'down' : 'up';
  const gridFlowClass = !gridActive
    ? ''
    : gridDir === 'down'
      ? 'scada-flow-active-fwd'
      : 'scada-flow-active-rev';

  const pvActive = step.pvUsedKw >= FLOW_THRESHOLD_KW;
  const bessAbs = Math.abs(step.bessNetKw);
  const bessActive = bessAbs >= FLOW_THRESHOLD_KW;
  const bessDir: 'up' | 'down' = step.bessNetKw > 0 ? 'up' : 'down';
  const bessFlowClass = !bessActive
    ? ''
    : bessDir === 'up'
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
  const socLitCount = Math.round(Math.max(0, Math.min(100, step.socEndPct)) / 10);

  return (
    <svg
      viewBox="-16 0 992 440"
      className="w-full h-auto block select-none bg-instrument"
      role="img"
      aria-label={t.scada.diagramTitle}
    >
      <defs>
        <pattern id="scada-grid-desktop" width="20" height="20" patternUnits="userSpaceOnUse">
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="#EEF1F5"
            strokeWidth="1"
          />
        </pattern>
      </defs>

      {/* Subtle engineering grid canvas */}
      <rect x="-16" y="0" width="992" height="440" fill="#FFFFFF" />
      <rect x="-16" y="0" width="992" height="440" fill="url(#scada-grid-desktop)" />

      {/* Top-Left Substation Telemetry Nameplate (x: 16..292, y: 18..114; 32px left margin) */}
      <g>
        <rect x="16" y="18" width="276" height="96" fill="#F5F7F9" stroke="#C4CDD6" strokeWidth="1" />
        <rect x="16" y="18" width="276" height="22" fill="#DCE2E8" stroke="#C4CDD6" strokeWidth="1" />
        <text
          x="26"
          y="33"
          fill="#14191F"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="'Space Grotesk', sans-serif"
        >
          SUBSTATION TELEMETRY | {step.timeLabel}
        </text>
        <text
          x="28"
          y="58"
          fill="#4B5663"
          fontSize="10.5"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {t.playback.tariffPeriod}: {step.tariffPeriod} ({step.importRateMadPerKwh.toFixed(4)} MAD)
        </text>
        <text
          x="28"
          y="78"
          fill="#4B5663"
          fontSize="10.5"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {t.scada.stepCost}: {step.stepNetCostMad.toFixed(2)} MAD
        </text>
        <text
          x="28"
          y="98"
          fill="#15803D"
          fontSize="10.5"
          fontWeight="600"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {t.scada.balanceCheck}: {Math.abs(step.balanceResidualKw).toExponential(1)} kW
        </text>
      </g>

      {/* ================================================================= */}
      {/* TOP CENTER FEEDER: ONEE 22 kV GRID -> TR-01 -> CB-01 -> BUSBAR    */}
      {/* ================================================================= */}
      <g>
        {/* IEC 60617 Grid Source Symbol (22 kV Bus + Utility Feed) */}
        <rect
          x={GRID_X - 68}
          y={18}
          width={136}
          height={32}
          fill={step.isIslanded ? '#FEE2E2' : '#F5F7F9'}
          stroke={step.isIslanded ? '#DC2626' : '#1D4ED8'}
          strokeWidth={1.5}
        />
        <text
          x={GRID_X}
          y={38}
          textAnchor="middle"
          fill={step.isIslanded ? '#DC2626' : '#1D4ED8'}
          fontSize="11"
          fontWeight="700"
          fontFamily="'Space Grotesk', sans-serif"
        >
          {t.scada.oneeGridLabel}
        </text>

        {/* Feeder line top segment: Grid -> TR-01 */}
        <line
          x1={GRID_X}
          y1={50}
          x2={GRID_X}
          y2={80}
          stroke="#C4CDD6"
          strokeWidth={4}
        />
        <line
          x1={GRID_X}
          y1={50}
          x2={GRID_X}
          y2={80}
          stroke={step.isIslanded ? '#DC2626' : gridActive ? '#1D4ED8' : '#8C9AA8'}
          strokeWidth={2.5}
          className={gridFlowClass}
          style={
            gridActive
              ? { animationDuration: `${computeFlowDurationSec(gridAbs)}s` }
              : undefined
          }
        />

        {/* IEC 60617 Two-Winding Power Transformer TR-01 */}
        <circle
          cx={GRID_X}
          cy={94}
          r={14}
          fill="#FFFFFF"
          stroke={step.isIslanded ? '#DC2626' : '#14191F'}
          strokeWidth={1.8}
        />
        <circle
          cx={GRID_X}
          cy={112}
          r={14}
          fill="none"
          stroke={step.isIslanded ? '#DC2626' : '#14191F'}
          strokeWidth={1.8}
        />
        <text
          x={GRID_X - 24}
          y={107}
          textAnchor="end"
          fill="#4B5663"
          fontSize="10"
          fontWeight="600"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {t.scada.transformerLabel}
        </text>

        {/* Feeder line TR-01 -> CB-01 */}
        <line
          x1={GRID_X}
          y1={126}
          x2={GRID_X}
          y2={150}
          stroke="#C4CDD6"
          strokeWidth={4}
        />
        <line
          x1={GRID_X}
          y1={126}
          x2={GRID_X}
          y2={150}
          stroke={step.isIslanded ? '#DC2626' : gridActive ? '#1D4ED8' : '#8C9AA8'}
          strokeWidth={2.5}
          className={gridFlowClass}
          style={
            gridActive
              ? { animationDuration: `${computeFlowDurationSec(gridAbs)}s` }
              : undefined
          }
        />

        {/* IEC Breaker CB-01 */}
        <IecBreaker
          x={GRID_X}
          yTop={150}
          id="CB-01"
          labelSide="left"
          isOpen={step.isIslanded}
          isAlert={step.isOvershoot}
          stateLabel={step.isIslanded ? t.badges.open : t.badges.closed}
        />

        {/* Feeder line CB-01 -> BUSBAR */}
        <line
          x1={GRID_X}
          y1={184}
          x2={GRID_X}
          y2={BUS_Y}
          stroke="#C4CDD6"
          strokeWidth={4}
        />
        <line
          x1={GRID_X}
          y1={184}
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
        <FlowChevron
          x={GRID_X}
          y={206}
          direction={gridDir}
          color="#1D4ED8"
          visible={gridActive}
        />

        {/* Grid Live Telemetry Box (right of GRID_X: x=540..760, y=58..148) */}
        <rect
          x="540"
          y="58"
          width="224"
          height="90"
          fill="#F5F7F9"
          stroke={step.isIslanded || step.isOvershoot ? '#DC2626' : '#C4CDD6'}
          strokeWidth={step.isIslanded || step.isOvershoot ? 1.5 : 1}
        />
        <rect
          x="540"
          y="58"
          width="224"
          height="22"
          fill={step.isIslanded ? '#FEE2E2' : '#DCE2E8'}
          stroke="#C4CDD6"
          strokeWidth="1"
        />
        <text
          x="550"
          y="73"
          fill="#14191F"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="'Space Grotesk', sans-serif"
        >
          ONEE MT METER
        </text>
        <text
          x="754"
          y="73"
          textAnchor="end"
          fill={step.isIslanded ? '#DC2626' : '#1D4ED8'}
          fontSize="10"
          fontWeight="700"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {gridBadge}
        </text>
        <text
          x="550"
          y="102"
          fill="#14191F"
          fontSize="18"
          fontWeight="600"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {step.gridNetKw > 0.05 ? '+' : ''}
          {step.gridNetKw.toFixed(1)} kW
        </text>
        <text
          x="550"
          y="122"
          fill="#4B5663"
          fontSize="10.5"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {t.kpi.subscribedLimit}: {site.subscribedPowerKw} {t.kpi.subscribedEqUnit} |{' '}
          {(Math.abs(step.gridNetKw) / site.powerFactor).toFixed(0)} kVA
        </text>
        <text
          x="550"
          y="138"
          fill={step.isOvershoot ? '#DC2626' : '#15803D'}
          fontSize="10"
          fontWeight="600"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {step.isOvershoot
            ? `${t.kpi.overshoot}: +${(step.gridImportKw - site.subscribedPowerKw).toFixed(1)} kW`
            : step.isIslanded
              ? 'CB-01 TRIPPED | 0.0 kW'
              : `${t.badges.normal} (≤ ${site.subscribedPowerKw} ${t.kpi.subscribedEqUnit})`}
        </text>
      </g>

      {/* ================================================================= */}
      {/* 400 V AC MAIN BUSBAR (HORIZONTAL CENTER)                          */}
      {/* ================================================================= */}
      <g>
        <line
          x1={BUS_X_START}
          y1={BUS_Y}
          x2={BUS_X_END}
          y2={BUS_Y}
          stroke="#14191F"
          strokeWidth={6}
        />
        {/* Busbar terminal tie nodes */}
        <circle cx={GRID_X} cy={BUS_Y} r={5} fill="#14191F" />
        <circle cx={PV_X} cy={BUS_Y} r={5} fill="#14191F" />
        <circle cx={LOAD_X} cy={BUS_Y} r={5} fill="#14191F" />
        <text
          x={BUS_X_START}
          y={BUS_Y - 10}
          fill="#14191F"
          fontSize="11"
          fontWeight="700"
          fontFamily="'Space Grotesk', sans-serif"
        >
          {t.scada.busbarLabel}
        </text>
        <text
          x={BUS_X_END}
          y={BUS_Y - 10}
          textAnchor="end"
          fill="#4B5663"
          fontSize="10.5"
          fontFamily="'IBM Plex Mono', monospace"
        >
          50.00 Hz | PF {site.powerFactor.toFixed(2)}
        </text>
      </g>

      {/* ================================================================= */}
      {/* BOTTOM LEFT FEEDER: PV ARRAY -> INV-01 -> CB-02 -> BUSBAR         */}
      {/* ================================================================= */}
      <g>
        {/* Conductor drawn from PV up to Busbar so fwd animation moves UP into bus */}
        <line x1={PV_X} y1={368} x2={PV_X} y2={288} stroke="#C4CDD6" strokeWidth={4} />
        <line
          x1={PV_X}
          y1={368}
          x2={PV_X}
          y2={288}
          stroke={pvActive ? '#D97706' : '#8C9AA8'}
          strokeWidth={2.5}
          className={pvActive ? 'scada-flow-active-fwd' : ''}
          style={
            pvActive
              ? { animationDuration: `${computeFlowDurationSec(step.pvUsedKw)}s` }
              : undefined
          }
        />

        <line x1={PV_X} y1={254} x2={PV_X} y2={BUS_Y} stroke="#C4CDD6" strokeWidth={4} />
        <line
          x1={PV_X}
          y1={254}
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
        <FlowChevron x={PV_X} y={242} direction="up" color="#D97706" visible={pvActive} />

        {/* Breaker CB-02 (trips OPEN on anti-islanding when no grid-forming BESS is present) */}
        <IecBreaker
          x={PV_X}
          yTop={254}
          id="CB-02"
          labelSide="right"
          isOpen={step.isPvAntiIslandingTrip}
          isAlert={step.activeFaults.includes('pv_string_fault') || step.activeFaults.includes('inverter_derating')}
          stateLabel={step.isPvAntiIslandingTrip ? t.badges.open : t.badges.closed}
        />

        {/* IEC 60617 DC/AC Inverter INV-01 */}
        <rect
          x={PV_X - 20}
          y={312}
          width={40}
          height={36}
          fill="#FFFFFF"
          stroke={step.activeFaults.includes('inverter_derating') ? '#CA8A04' : '#D97706'}
          strokeWidth={1.8}
        />
        <line x1={PV_X - 20} y1={348} x2={PV_X + 20} y2={312} stroke="#4B5663" strokeWidth={1.2} />
        <text x={PV_X - 13} y={327} fill="#14191F" fontSize="12" fontFamily="'IBM Plex Mono', monospace">
          ~
        </text>
        <text x={PV_X + 6} y={344} fill="#14191F" fontSize="12" fontFamily="'IBM Plex Mono', monospace">
          =
        </text>
        <text
          x={PV_X + 25}
          y={328}
          fill="#14191F"
          fontSize="10"
          fontWeight="600"
          fontFamily="'IBM Plex Mono', monospace"
        >
          INV-01
        </text>
        <text
          x={PV_X + 25}
          y={341}
          fill="#4B5663"
          fontSize="9"
          fontFamily="'IBM Plex Mono', monospace"
        >
          DC/AC
        </text>

        {/* IEC 60617 PV Array Symbol */}
        <rect
          x={PV_X - 28}
          y={368}
          width={56}
          height={34}
          fill="#FEF3C7"
          stroke="#D97706"
          strokeWidth={1.8}
        />
        <line x1={PV_X - 28} y1={385} x2={PV_X + 28} y2={385} stroke="#D97706" strokeWidth={1} />
        <line x1={PV_X - 10} y1={368} x2={PV_X - 10} y2={402} stroke="#D97706" strokeWidth={1} />
        <line x1={PV_X + 10} y1={368} x2={PV_X + 10} y2={402} stroke="#D97706" strokeWidth={1} />
        <text
          x={PV_X}
          y={418}
          textAnchor="middle"
          fill="#14191F"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="'Space Grotesk', sans-serif"
        >
          {t.scada.pvArrayLabel} ({site.pvDcCapacityKwp} kWp)
        </text>

        {/* PV Telemetry Box (left of PV_X: x=16..176, y=262..362; 32px left margin) */}
        <rect x="16" y="262" width="160" height="100" fill="#F5F7F9" stroke="#C4CDD6" strokeWidth="1" />
        <rect x="16" y="262" width="160" height="20" fill="#DCE2E8" stroke="#C4CDD6" strokeWidth="1" />
        <text x="24" y="276" fill="#14191F" fontSize="10" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
          SOLAR PV
        </text>
        <text x="168" y="276" textAnchor="end" fill="#D97706" fontSize="9.5" fontWeight="700" fontFamily="'IBM Plex Mono', monospace">
          {step.pvCurtailedKw > 0.1 ? t.badges.curtailed : pvActive ? 'GEN' : t.badges.idle}
        </text>
        <text x="24" y="304" fill="#14191F" fontSize="16" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
          {step.pvUsedKw.toFixed(1)} kW
        </text>
        <text x="24" y="322" fill="#4B5663" fontSize="10" fontFamily="'IBM Plex Mono', monospace">
          G: {step.effectiveIrradianceWm2.toFixed(0)} W/m²
        </text>
        <text x="24" y="338" fill="#4B5663" fontSize="10" fontFamily="'IBM Plex Mono', monospace">
          Tcell: {step.cellTempC.toFixed(1)} °C
        </text>
        <text
          x="24"
          y="354"
          fill={step.pvCurtailedKw > 0.1 ? '#7E22CE' : '#4B5663'}
          fontSize="10"
          fontWeight={step.pvCurtailedKw > 0.1 ? '600' : '400'}
          fontFamily="'IBM Plex Mono', monospace"
        >
          {t.kpi.pvCurtailed}: {step.pvCurtailedKw.toFixed(1)} kW
        </text>
      </g>

      {/* ================================================================= */}
      {/* BOTTOM CENTER FEEDER: BESS -> PCS-01 -> CB-03 -> BUSBAR           */}
      {/* ================================================================= */}
      <g>
        {/* Conductor drawn bottom-to-top so fwd = DISCHARGE (up), rev = CHARGE (down) */}
        <line x1={BESS_X} y1={368} x2={BESS_X} y2={288} stroke="#C4CDD6" strokeWidth={4} />
        <line
          x1={BESS_X}
          y1={368}
          x2={BESS_X}
          y2={288}
          stroke={bessActive ? '#0F766E' : '#8C9AA8'}
          strokeWidth={2.5}
          className={bessFlowClass}
          style={
            bessActive
              ? { animationDuration: `${computeFlowDurationSec(bessAbs)}s` }
              : undefined
          }
        />

        <line x1={BESS_X} y1={254} x2={BESS_X} y2={BUS_Y} stroke="#C4CDD6" strokeWidth={4} />
        <line
          x1={BESS_X}
          y1={254}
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
        <FlowChevron x={BESS_X} y={242} direction={bessDir} color="#0F766E" visible={bessActive} />

        {/* Breaker CB-03 */}
        <IecBreaker
          x={BESS_X}
          yTop={254}
          id="CB-03"
          labelSide="right"
          isOpen={false}
          isAlert={step.socEndPct <= site.socMinPct + 0.05}
          stateLabel={t.badges.closed}
        />

        {/* IEC 60617 Bidirectional PCS-01 */}
        <rect
          x={BESS_X - 20}
          y={312}
          width={40}
          height={36}
          fill="#FFFFFF"
          stroke="#0F766E"
          strokeWidth={1.8}
        />
        <line x1={BESS_X - 20} y1={348} x2={BESS_X + 20} y2={312} stroke="#4B5663" strokeWidth={1.2} />
        <text x={BESS_X - 13} y={327} fill="#14191F" fontSize="12" fontFamily="'IBM Plex Mono', monospace">
          ~
        </text>
        <text x={BESS_X + 6} y={344} fill="#14191F" fontSize="12" fontFamily="'IBM Plex Mono', monospace">
          =
        </text>
        <text
          x={BESS_X + 26}
          y={334}
          fill="#4B5663"
          fontSize="10"
          fontWeight="600"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {t.scada.pcsLabel}
        </text>

        {/* IEC 60617 Battery Cell Stack Symbol */}
        <rect
          x={BESS_X - 30}
          y={368}
          width={60}
          height={34}
          fill="#F5F7F9"
          stroke="#0F766E"
          strokeWidth={1.8}
        />
        {/* Long thin + short thick plates */}
        <line x1={BESS_X - 14} y1={375} x2={BESS_X - 14} y2={395} stroke="#14191F" strokeWidth={1.5} />
        <line x1={BESS_X - 6} y1={380} x2={BESS_X - 6} y2={390} stroke="#14191F" strokeWidth={3.2} />
        <line x1={BESS_X + 6} y1={375} x2={BESS_X + 6} y2={395} stroke="#14191F" strokeWidth={1.5} />
        <line x1={BESS_X + 14} y1={380} x2={BESS_X + 14} y2={390} stroke="#14191F" strokeWidth={3.2} />

        {/* Mini 10-segment SoC bar inside SVG beneath BESS */}
        <rect x={BESS_X - 42} y={408} width={84} height={10} fill="#FFFFFF" stroke="#8C9AA8" strokeWidth={1} />
        {Array.from({ length: 10 }, (_, idx) => (
          <rect
            key={idx}
            x={BESS_X - 40 + idx * 8}
            y={410}
            width={6}
            height={6}
            fill={idx < socLitCount ? socColor : '#DCE2E8'}
          />
        ))}
        <text
          x={BESS_X}
          y={432}
          textAnchor="middle"
          fill="#14191F"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="'Space Grotesk', sans-serif"
        >
          {t.scada.bessUnitLabel} ({site.bessCapacityKwh} kWh)
        </text>

        {/* BESS Telemetry Box (left of BESS_X: x=304..450, y=262..362) */}
        <rect x="304" y="262" width="146" height="100" fill="#F5F7F9" stroke="#C4CDD6" strokeWidth="1" />
        <rect x="304" y="262" width="146" height="20" fill="#DCE2E8" stroke="#C4CDD6" strokeWidth="1" />
        <text x="312" y="276" fill="#14191F" fontSize="10" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
          BESS
        </text>
        <text x="442" y="276" textAnchor="end" fill="#0F766E" fontSize="9.5" fontWeight="700" fontFamily="'IBM Plex Mono', monospace">
          {bessBadge}
        </text>
        <text x="312" y="304" fill="#14191F" fontSize="16" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
          {step.bessNetKw > 0.05 ? '+' : ''}
          {step.bessNetKw.toFixed(1)} kW
        </text>
        <text x="312" y="324" fill={socColor} fontSize="11" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
          {t.kpi.soc}: {step.socEndPct.toFixed(1)}%
        </text>
        <text x="312" y="340" fill="#4B5663" fontSize="10" fontFamily="'IBM Plex Mono', monospace">
          {t.kpi.efc}: {step.cumulativeEfc.toFixed(2)} cyc
        </text>
        <text x="312" y="354" fill="#4B5663" fontSize="9.5" fontFamily="'IBM Plex Mono', monospace">
          Max: ±{site.bessMaxPowerKw} kW
        </text>
      </g>

      {/* ================================================================= */}
      {/* BOTTOM RIGHT FEEDER: BUSBAR -> CB-04 -> INDUSTRIAL LOAD           */}
      {/* ================================================================= */}
      <g>
        {/* Conductor drawn top-to-bottom so fwd moves DOWN into plant load */}
        <line x1={LOAD_X} y1={BUS_Y} x2={LOAD_X} y2={254} stroke="#C4CDD6" strokeWidth={4} />
        <line
          x1={LOAD_X}
          y1={BUS_Y}
          x2={LOAD_X}
          y2={254}
          stroke={isLoadShed ? '#DC2626' : loadActive ? '#14191F' : '#8C9AA8'}
          strokeWidth={2.5}
          className={loadActive ? 'scada-flow-active-fwd' : ''}
          style={
            loadActive
              ? { animationDuration: `${computeFlowDurationSec(step.loadServedKw)}s` }
              : undefined
          }
        />
        <FlowChevron
          x={LOAD_X}
          y={242}
          direction="down"
          color={isLoadShed ? '#DC2626' : '#14191F'}
          visible={loadActive}
        />

        <line x1={LOAD_X} y1={288} x2={LOAD_X} y2={336} stroke="#C4CDD6" strokeWidth={4} />
        <line
          x1={LOAD_X}
          y1={288}
          x2={LOAD_X}
          y2={336}
          stroke={isLoadShed ? '#DC2626' : loadActive ? '#14191F' : '#8C9AA8'}
          strokeWidth={2.5}
          className={loadActive ? 'scada-flow-active-fwd' : ''}
          style={
            loadActive
              ? { animationDuration: `${computeFlowDurationSec(step.loadServedKw)}s` }
              : undefined
          }
        />

        {/* Breaker CB-04 (highlights partial shedding if pLoadShed > 0) */}
        <IecBreaker
          x={LOAD_X}
          yTop={254}
          id="CB-04"
          labelSide="left"
          isOpen={false}
          isAlert={isLoadShed}
          stateLabel={isLoadShed ? t.badges.shedding : t.badges.closed}
        />

        {/* IEC 60617 Industrial Motor / Plant Load Symbol */}
        <circle
          cx={LOAD_X}
          cy={364}
          r={28}
          fill={isLoadShed ? '#FEE2E2' : '#F5F7F9'}
          stroke={isLoadShed ? '#DC2626' : '#14191F'}
          strokeWidth={2}
        />
        <text
          x={LOAD_X}
          y={362}
          textAnchor="middle"
          fill="#14191F"
          fontSize="15"
          fontWeight="700"
          fontFamily="'Space Grotesk', sans-serif"
        >
          M
        </text>
        <text
          x={LOAD_X}
          y={378}
          textAnchor="middle"
          fill="#4B5663"
          fontSize="10"
          fontFamily="'IBM Plex Mono', monospace"
        >
          3~ 400 V
        </text>
        <text
          x={LOAD_X}
          y={412}
          textAnchor="middle"
          fill="#14191F"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="'Space Grotesk', sans-serif"
        >
          {t.scada.industrialLoadLabel}
        </text>

        {/* Load Telemetry Box (right of LOAD_X: x=784..944, y=262..362; 32px right margin) */}
        <rect
          x="784"
          y="262"
          width="160"
          height="100"
          fill="#F5F7F9"
          stroke={isLoadShed ? '#DC2626' : '#C4CDD6'}
          strokeWidth={isLoadShed ? 1.5 : 1}
        />
        <rect
          x="784"
          y="262"
          width="160"
          height="20"
          fill={isLoadShed ? '#FEE2E2' : '#DCE2E8'}
          stroke="#C4CDD6"
          strokeWidth="1"
        />
        <text x="792" y="276" fill="#14191F" fontSize="10" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
          PLANT LOAD
        </text>
        <text
          x="936"
          y="276"
          textAnchor="end"
          fill={isLoadShed ? '#DC2626' : '#15803D'}
          fontSize="9.5"
          fontWeight="700"
          fontFamily="'IBM Plex Mono', monospace"
        >
          {isLoadShed ? t.badges.shedding : t.badges.normal}
        </text>
        <text x="792" y="304" fill="#14191F" fontSize="16" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
          {step.loadServedKw.toFixed(1)} kW
        </text>
        <text x="792" y="324" fill="#4B5663" fontSize="10" fontFamily="'IBM Plex Mono', monospace">
          Dem: {step.loadDemandKw.toFixed(1)} kW
        </text>
        <text
          x="792"
          y="340"
          fill={isLoadShed ? '#DC2626' : '#4B5663'}
          fontSize="10"
          fontWeight={isLoadShed ? '600' : '400'}
          fontFamily="'IBM Plex Mono', monospace"
        >
          {t.kpi.loadShed}: {step.loadShedKw.toFixed(1)} kW
        </text>
        <text x="792" y="354" fill="#4B5663" fontSize="9.5" fontFamily="'IBM Plex Mono', monospace">
          {(step.loadServedKw / site.powerFactor).toFixed(0)} kVA
        </text>
      </g>
    </svg>
  );
};
