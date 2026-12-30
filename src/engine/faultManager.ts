import { AlarmEntry, FaultEvent, FaultType, formatStepTime, STEPS_PER_DAY } from './types';

export interface ActiveFaultModifiers {
  irradianceMultiplier: number;
  stringFaultMultiplier: number;
  inverterDeratingMultiplier: number;
  isIslanded: boolean;
  activeFaults: FaultType[];
}

export const CLOUD_TRANSIENT_DURATION_STEPS = 4; // 4 x 15 min = 1 hour

/**
 * Normalizes a fault event (setting endStep for bounded faults like cloud_transient).
 */
export function createFaultEvent(type: FaultType, startStep: number): FaultEvent {
  const clampedStart = Math.max(0, Math.min(STEPS_PER_DAY - 1, Math.floor(startStep)));
  if (type === 'cloud_transient') {
    return {
      type,
      startStep: clampedStart,
      endStep: Math.min(STEPS_PER_DAY - 1, clampedStart + CLOUD_TRANSIENT_DURATION_STEPS - 1),
    };
  }
  return {
    type,
    startStep: clampedStart,
    endStep: null,
  };
}

/**
 * Evaluates active fault modifiers strictly at stepIndex (no lookahead).
 */
export function getActiveFaultModifiers(
  faults: readonly FaultEvent[],
  stepIndex: number
): ActiveFaultModifiers {
  let irradianceMultiplier = 1;
  let stringFaultMultiplier = 1;
  let inverterDeratingMultiplier = 1;
  let isIslanded = false;
  const activeSet = new Set<FaultType>();

  for (const fault of faults) {
    if (stepIndex < fault.startStep) continue;
    if (fault.endStep !== null && stepIndex > fault.endStep) continue;

    activeSet.add(fault.type);
    switch (fault.type) {
      case 'cloud_transient':
        irradianceMultiplier = Math.min(irradianceMultiplier, 0.3);
        break;
      case 'pv_string_fault':
        stringFaultMultiplier = Math.min(stringFaultMultiplier, 0.75);
        break;
      case 'inverter_derating':
        inverterDeratingMultiplier = Math.min(inverterDeratingMultiplier, 0.6);
        break;
      case 'grid_outage':
        isIslanded = true;
        break;
    }
  }

  return {
    irradianceMultiplier,
    stringFaultMultiplier,
    inverterDeratingMultiplier,
    isIslanded,
    activeFaults: Array.from(activeSet),
  };
}

/**
 * Generates causal fault injection & recovery alarms occurring at exactly stepIndex.
 */
export function getFaultTransitionAlarms(
  faults: readonly FaultEvent[],
  stepIndex: number
): AlarmEntry[] {
  const alarms: AlarmEntry[] = [];
  const timeLabel = formatStepTime(stepIndex);

  for (const fault of faults) {
    if (fault.startStep === stepIndex) {
      switch (fault.type) {
        case 'cloud_transient':
          alarms.push({
            id: `fault-cloud-start-${stepIndex}`,
            stepIndex,
            timeLabel,
            severity: 'WARNING',
            source: 'METEO-01',
            code: 'ALM-PV-CLOUD',
            messageEn: 'Cloud transient detected: irradiance dropped by 70% for 1 hour.',
            messageFr: 'Passage nuageux détecté : irradiance réduite de 70% pendant 1 heure.',
          });
          break;
        case 'pv_string_fault':
          alarms.push({
            id: `fault-string-start-${stepIndex}`,
            stepIndex,
            timeLabel,
            severity: 'WARNING',
            source: 'PV-DC-BUS',
            code: 'ALM-PV-STR',
            messageEn: 'PV string combiner fault: -25% DC array output capacity.',
            messageFr: 'Défaut boîte de jonction string PV : perte de 25% de puissance DC.',
          });
          break;
        case 'inverter_derating':
          alarms.push({
            id: `fault-inv-start-${stepIndex}`,
            stepIndex,
            timeLabel,
            severity: 'WARNING',
            source: 'INV-01',
            code: 'ALM-INV-DERATE',
            messageEn: 'Inverter thermal derating active: AC output capped at 60% nominal.',
            messageFr: 'Déclassement thermique onduleur actif : sortie AC bridée à 60% nominal.',
          });
          break;
        case 'grid_outage':
          alarms.push({
            id: `fault-grid-start-${stepIndex}`,
            stepIndex,
            timeLabel,
            severity: 'CRITICAL',
            source: 'CB-01 / ONEE',
            code: 'ALM-GRID-LOSS',
            messageEn: 'ONEE 22 kV grid outage: CB-01 tripped OPEN, microgrid operating ISLANDED.',
            messageFr: 'Coupure réseau ONEE 22 kV : disjoncteur CB-01 OUVERT, fonctionnement en îlotage.',
          });
          break;
      }
    }

    if (
      fault.type === 'cloud_transient' &&
      fault.endStep !== null &&
      fault.endStep + 1 === stepIndex &&
      stepIndex < STEPS_PER_DAY
    ) {
      alarms.push({
        id: `fault-cloud-rec-${stepIndex}`,
        stepIndex,
        timeLabel,
        severity: 'INFO',
        source: 'METEO-01',
        code: 'ALM-PV-CLOUD-CLR',
        messageEn: 'Cloud transient cleared: irradiance recovered to baseline profile.',
        messageFr: 'Fin du passage nuageux : irradiance revenue au profil nominal.',
      });
    }
  }

  return alarms;
}
