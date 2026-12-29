import { StepTelemetry } from './types';

export const CSV_UTF8_BOM = '\uFEFF';

export const CSV_HEADERS = [
  'Time',
  'Tariff_Period',
  'Tariff_MAD_kWh',
  'Irradiance_Wm2',
  'Ambient_Temp_C',
  'Cell_Temp_C',
  'Load_Demand_kW',
  'Load_Served_kW',
  'Load_Shed_kW',
  'PV_Available_kW',
  'PV_Used_kW',
  'PV_Curtailed_kW',
  'BESS_Net_kW',
  'BESS_SoC_Pct',
  'Grid_Net_kW',
  'Balance_Error_kW',
  'Step_Cost_MAD',
] as const;

/**
 * Generates an Excel-compatible UTF-8 BOM CSV string containing 1 header + 96 telemetry rows.
 * Pure function with zero DOM dependencies.
 */
export function buildTelemetryCsv(steps: readonly StepTelemetry[]): string {
  const lines: string[] = [CSV_HEADERS.join(',')];

  for (const s of steps) {
    const row = [
      s.timeLabel,
      s.tariffPeriod,
      s.importRateMadPerKwh.toFixed(4),
      s.effectiveIrradianceWm2.toFixed(1),
      s.ambientTempC.toFixed(1),
      s.cellTempC.toFixed(1),
      s.loadDemandKw.toFixed(2),
      s.loadServedKw.toFixed(2),
      s.loadShedKw.toFixed(2),
      s.pvAvailableKw.toFixed(2),
      s.pvUsedKw.toFixed(2),
      s.pvCurtailedKw.toFixed(2),
      s.bessNetKw.toFixed(2),
      s.socEndPct.toFixed(2),
      s.gridNetKw.toFixed(2),
      s.balanceResidualKw.toExponential(3),
      s.stepNetCostMad.toFixed(4),
    ];
    lines.push(row.join(','));
  }

  return `${CSV_UTF8_BOM}${lines.join('\n')}`;
}
