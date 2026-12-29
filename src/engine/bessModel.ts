import { BessMode, DT_HOURS, SiteConfig } from './types';

export interface BessStepResult {
  bessChargeKw: number;
  bessDischargeKw: number;
  bessNetKw: number; // >0 DISCHARGE, <0 CHARGE
  bessMode: BessMode;
  socStartPct: number;
  socEndPct: number;
  efcDelta: number;
}

const EPS = 1e-9;

export function getBessOneWayEfficiency(site: SiteConfig): number {
  return Math.sqrt(site.bessRoundTripEff);
}

/**
 * Maximum AC bus charging power (kW >= 0) allowed during dtHours without exceeding socMaxPct.
 */
export function getMaxBessChargeKw(
  site: SiteConfig,
  socPct: number,
  dtHours: number = DT_HOURS
): number {
  if (site.bessCapacityKwh <= 0 || site.bessMaxPowerKw <= 0 || dtHours <= 0) {
    return 0;
  }
  const eta = getBessOneWayEfficiency(site);
  const headroomPct = Math.max(0, site.socMaxPct - socPct);
  const maxFromSocKw = ((headroomPct / 100) * site.bessCapacityKwh) / (eta * dtHours);
  return Math.max(0, Math.min(site.bessMaxPowerKw, maxFromSocKw));
}

/**
 * Maximum AC bus discharging power (kW >= 0) allowed during dtHours without dropping below socMinPct.
 */
export function getMaxBessDischargeKw(
  site: SiteConfig,
  socPct: number,
  dtHours: number = DT_HOURS
): number {
  if (site.bessCapacityKwh <= 0 || site.bessMaxPowerKw <= 0 || dtHours <= 0) {
    return 0;
  }
  const eta = getBessOneWayEfficiency(site);
  const availablePct = Math.max(0, socPct - site.socMinPct);
  const maxFromSocKw = ((availablePct / 100) * site.bessCapacityKwh * eta) / dtHours;
  return Math.max(0, Math.min(site.bessMaxPowerKw, maxFromSocKw));
}

/**
 * Applies a requested BESS net power setpoint (kW):
 * requestedNetKw > 0 -> DISCHARGE (supplying AC bus)
 * requestedNetKw < 0 -> CHARGE (absorbing from AC bus)
 * Caps power strictly BEFORE updating SoC so energy conservation and [socMinPct, socMaxPct] never conflict.
 */
export function applyBessStep(
  site: SiteConfig,
  socStartPct: number,
  requestedNetKw: number,
  dtHours: number = DT_HOURS
): BessStepResult {
  if (site.bessCapacityKwh <= 0 || site.bessMaxPowerKw <= 0) {
    return {
      bessChargeKw: 0,
      bessDischargeKw: 0,
      bessNetKw: 0,
      bessMode: 'IDLE',
      socStartPct,
      socEndPct: socStartPct,
      efcDelta: 0,
    };
  }

  const eta = getBessOneWayEfficiency(site);
  let bessChargeKw = 0;
  let bessDischargeKw = 0;

  if (requestedNetKw > EPS) {
    const maxDischarge = getMaxBessDischargeKw(site, socStartPct, dtHours);
    bessDischargeKw = Math.min(requestedNetKw, maxDischarge);
  } else if (requestedNetKw < -EPS) {
    const maxCharge = getMaxBessChargeKw(site, socStartPct, dtHours);
    bessChargeKw = Math.min(-requestedNetKw, maxCharge);
  }

  // Enforce strict mutual exclusivity
  if (bessChargeKw <= EPS) bessChargeKw = 0;
  if (bessDischargeKw <= EPS) bessDischargeKw = 0;
  if (bessChargeKw > 0 && bessDischargeKw > 0) {
    // Unreachable by branch logic above, retained as safety guard
    if (bessDischargeKw >= bessChargeKw) {
      bessDischargeKw -= bessChargeKw;
      bessChargeKw = 0;
    } else {
      bessChargeKw -= bessDischargeKw;
      bessDischargeKw = 0;
    }
  }

  let deltaSocPct = 0;
  if (bessChargeKw > 0) {
    deltaSocPct = ((bessChargeKw * eta * dtHours) / site.bessCapacityKwh) * 100;
  } else if (bessDischargeKw > 0) {
    deltaSocPct = -((bessDischargeKw * dtHours) / (eta * site.bessCapacityKwh)) * 100;
  }

  const rawSocEnd = socStartPct + deltaSocPct;
  const socEndPct = Math.min(site.socMaxPct, Math.max(site.socMinPct, rawSocEnd));

  const efcDelta =
    (bessChargeKw * eta * dtHours + (bessDischargeKw * dtHours) / eta) /
    (2 * site.bessCapacityKwh);

  const bessNetKw = bessDischargeKw - bessChargeKw;
  let bessMode: BessMode = 'IDLE';
  if (bessDischargeKw >= 0.05) {
    bessMode = 'DISCHARGE';
  } else if (bessChargeKw >= 0.05) {
    bessMode = 'CHARGE';
  }

  return {
    bessChargeKw,
    bessDischargeKw,
    bessNetKw,
    bessMode,
    socStartPct,
    socEndPct,
    efcDelta,
  };
}

/**
 * Computes AC discharge energy (kWh) available from current SoC down to targetSocPct.
 */
export function getAvailableAcDischargeEnergyKwh(
  site: SiteConfig,
  socPct: number,
  targetSocPct: number = site.socMinPct
): number {
  if (site.bessCapacityKwh <= 0) return 0;
  const eta = getBessOneWayEfficiency(site);
  const usablePct = Math.max(0, socPct - Math.max(site.socMinPct, targetSocPct));
  return (usablePct / 100) * site.bessCapacityKwh * eta;
}
