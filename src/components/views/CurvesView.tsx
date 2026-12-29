import React from 'react';
import { FaultEvent, SiteConfig, StepTelemetry, TariffSeason } from '../../engine/types';
import { Translations } from '../../i18n/translations';
import { PowerProfileChart } from '../scada/PowerProfileChart';
import { SecondaryTelemetryChart } from '../scada/SecondaryTelemetryChart';

interface CurvesViewProps {
  steps: readonly StepTelemetry[];
  currentStepIndex: number;
  site: SiteConfig;
  season: TariffSeason;
  faults: readonly FaultEvent[];
  t: Translations;
}

export const CurvesView: React.FC<CurvesViewProps> = ({
  steps,
  currentStepIndex,
  site,
  season,
  faults,
  t,
}) => {
  return (
    <div className="space-y-3">
      <PowerProfileChart
        steps={steps}
        currentStepIndex={currentStepIndex}
        site={site}
        season={season}
        faults={faults}
        t={t}
      />
      <SecondaryTelemetryChart
        steps={steps}
        currentStepIndex={currentStepIndex}
        site={site}
        t={t}
      />
    </div>
  );
};
