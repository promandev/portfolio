import { Chip } from '../../atoms/Chip';
import { Legend } from '../../atoms/Legend';
import { HudFrame } from '../HudFrame';
import { subsystemPlateStyles } from './SubsystemPlate.styles';
import type { SubsystemPlateProps } from './SubsystemPlate.types';

const segments = Array.from({ length: 16 }, (_, index) => index);

export const SubsystemPlate = ({ titleId, title, items }: SubsystemPlateProps) => {
  const styles = subsystemPlateStyles();

  return (
    <HudFrame as="article" aria-labelledby={titleId}>
      <Legend as="h3" id={titleId}>
        {title}
      </Legend>
      {/* A calibration sweep: every segment ends lit, so it says nothing about skill levels. */}
      <div aria-hidden="true" className={styles.strip()}>
        {segments.map((segment) => (
          <span
            key={segment}
            className={styles.segment()}
            style={{ animationDelay: `${String(segment * 45)}ms` }}
          />
        ))}
      </div>
      <ul className={styles.items()}>
        {items.map((item) => (
          <Chip key={item}>{item}</Chip>
        ))}
      </ul>
    </HudFrame>
  );
};
