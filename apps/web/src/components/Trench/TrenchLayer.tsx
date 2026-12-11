'use client';

import { TargetingHud, TrenchBackdrop } from '@portfolio/shared-ui';
import dynamic from 'next/dynamic';
import { useJourneyProgress } from './hooks/useJourneyProgress';
import { journey } from './journey';

// three.js is large: it is fetched only when this device is going to draw the scene.
const TrenchScene = dynamic(
  () => import('@portfolio/shared-ui/three').then((module) => module.TrenchScene),
  { ssr: false },
);

type TrenchLayerProps = {
  stages: readonly string[];
  stageLabel: string;
  advanceLabel: string;
  lockedLabel: string;
};

export const TrenchLayer = ({
  stages,
  stageLabel,
  advanceLabel,
  lockedLabel,
}: TrenchLayerProps) => {
  useJourneyProgress(journey);

  return (
    <>
      <TrenchBackdrop renderLive={(state) => <TrenchScene {...state} journey={journey} />} />
      <TargetingHud
        journey={journey}
        stages={stages}
        stageLabel={stageLabel}
        advanceLabel={advanceLabel}
        lockedLabel={lockedLabel}
      />
    </>
  );
};
