import type { Journey } from '../../utils/journey';

export type TargetingHudProps = {
  journey: Journey;
  // One name per stretch of the trench, in the order the page is read.
  stages: readonly string[];
  stageLabel: string;
  advanceLabel: string;
  lockedLabel: string;
};
