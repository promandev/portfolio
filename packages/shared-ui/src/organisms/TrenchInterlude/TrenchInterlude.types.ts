export type TrenchInterludeProps = {
  // The stretch that starts after this flight, counted from 1, out of `stages`.
  stage: number;
  stages: number;
  stageLabel: string;
  // The name of the section ahead. Without it the interlude is open sky for the end of the run.
  name?: string;
};
