import { trenchInterludeStyles } from './TrenchInterlude.styles';
import type { TrenchInterludeProps } from './TrenchInterlude.types';

const pad = (value: number) => String(value).padStart(2, '0');

// Open space between two sections where the trench fills the screen and the camera flies fast.
// The name of the section ahead holds near the top of the view while the flight lasts. It repeats
// a heading that is already on the page, so it is hidden from assistive technology.
export const TrenchInterlude = ({ stage, stages, stageLabel, name }: TrenchInterludeProps) => {
  const styles = trenchInterludeStyles();
  const counter = [stageLabel, pad(stage), '/', pad(stages)].join(' ');

  return (
    <div aria-hidden="true" data-trench-interlude="" className={styles.root()}>
      {name && (
        <div className={styles.marker()}>
          <p className={styles.counter()}>{counter}</p>
          <p className={styles.name()}>{name}</p>
          <i className={styles.rule()} />
        </div>
      )}
    </div>
  );
};
