import type { Journey } from '../../utils/journey';

export type TrenchScopeProps = {
  journey: Journey;
  // One name per stretch of the trench, in the order the page is read.
  stages: readonly string[];
  stageLabel: string;
  rangeLabel: string;
  lockedLabel: string;
  backToTopLabel: string;
  // The id of the element that takes the focus once the page is back at the top.
  topTarget: string;
};
