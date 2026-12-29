import { SiteConfig } from './types';

export const PV_NOCT_C = 45;
export const PV_TEMP_COEFF_PER_C = -0.0035;
export const PV_T_REF_C = 25;
export const PV_SYSTEM_DERATE = 0.86;

export interface PvStepInput {
  site: SiteConfig;
  irradianceWm2: number;
  ambientTempC: number;
  irradianceMultiplier?: number; // e.g., 0.3 for -70% cloud transient
  stringFaultMultiplier?: number; // e.g., 0.75 for -25% string fault
  inverterDeratingMultiplier?: number; // e.g., 0.60 for 60% inverter AC derating
}

export interface PvStepOutput {
  effectiveIrradianceWm2: number;
  cellTempC: number;
  tempFactor: number;
  pvDcKw: number;
  pvAvailableKw: number;
}

/**
 * Computes PV cell temperature via NOCT equation:
 * T_cell = T_amb + ((NOCT - 20) / 800) * G
 */
export function computeCellTempC(ambientTempC: number, irradianceWm2: number): number {
  const g = Math.max(0, irradianceWm2);
  return ambientTempC + ((PV_NOCT_C - 20) / 800) * g;
}

/**
 * Computes PV thermal efficiency factor:
 * tempFactor = 1 + tempCoeff * (T_cell - 25)
 */
export function computeTempFactor(cellTempC: number): number {
  return 1 + PV_TEMP_COEFF_PER_C * (cellTempC - PV_T_REF_C);
}

/**
 * Computes PV DC and inverter-limited AC available power for a single 15-min interval.
 */
export function computePvStep(input: PvStepInput): PvStepOutput {
  const {
    site,
    irradianceWm2,
    ambientTempC,
    irradianceMultiplier = 1,
    stringFaultMultiplier = 1,
    inverterDeratingMultiplier = 1,
  } = input;

  const effectiveIrradianceWm2 = Math.max(0, irradianceWm2 * irradianceMultiplier);
  const cellTempC = computeCellTempC(ambientTempC, effectiveIrradianceWm2);
  const tempFactor = computeTempFactor(cellTempC);

  if (site.pvDcCapacityKwp <= 0 || site.pvAcInverterKw <= 0 || effectiveIrradianceWm2 <= 0) {
    return {
      effectiveIrradianceWm2,
      cellTempC,
      tempFactor,
      pvDcKw: 0,
      pvAvailableKw: 0,
    };
  }

  const pvDcKw = Math.max(
    0,
    site.pvDcCapacityKwp *
      (effectiveIrradianceWm2 / 1000) *
      tempFactor *
      PV_SYSTEM_DERATE *
      stringFaultMultiplier
  );

  const acCapKw = Math.max(0, site.pvAcInverterKw * inverterDeratingMultiplier);
  const pvAvailableKw = Math.min(pvDcKw, acCapKw);

  return {
    effectiveIrradianceWm2,
    cellTempC,
    tempFactor,
    pvDcKw,
    pvAvailableKw,
  };
}

/**
 * Computes Performance Ratio (%):
 * PR = (E_pv_available_kWh) / (pvDcCapacityKwp * sum(G(t)/1000 * dt)) * 100
 * Returns null when cumulative irradiance or PV capacity is zero.
 */
export function computePerformanceRatioPct(
  pvAvailableEnergyKwh: number,
  pvDcCapacityKwp: number,
  cumulativeIrradianceKwhPerM2: number
): number | null {
  if (pvDcCapacityKwp <= 0 || cumulativeIrradianceKwhPerM2 <= 1e-9) {
    return null;
  }
  return (pvAvailableEnergyKwh / (pvDcCapacityKwp * cumulativeIrradianceKwhPerM2)) * 100;
}
