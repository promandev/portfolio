'use client';

import { TargetingHud, TrenchBackdrop, TrenchScope } from '@portfolio/shared-ui';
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
  rangeLabel: string;
  lockedLabel: string;
  backToTopLabel: string;
};

// The id of the main region, which the skip link already uses; the way back to the top lands there.
const topTarget = 'content';

export const TrenchLayer = ({
  stages,
  stageLabel,
  rangeLabel,
  lockedLabel,
  backToTopLabel,
}: TrenchLayerProps) => {
  useJourneyProgress(journey);

  return (
    <>
      <TrenchBackdrop renderLive={(state) => <TrenchScene {...state} journey={journey} />} />
      <TargetingHud journey={journey} lockedLabel={lockedLabel} />
      <TrenchScope
        journey={journey}
        stages={stages}
        stageLabel={stageLabel}
        rangeLabel={rangeLabel}
        lockedLabel={lockedLabel}
        backToTopLabel={backToTopLabel}
        topTarget={topTarget}
      />
    </>
  );
};
