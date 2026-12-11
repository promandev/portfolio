import { HudFrame, Legend, Text } from '@portfolio/shared-ui';
import { sectionPlateStyles } from './SectionPlateStyles';
import type { SectionPlateProps } from './SectionPlateTypes';

export const SectionPlate = ({ id, title, note }: SectionPlateProps) => {
  const styles = sectionPlateStyles();
  const titleId = `${id}-title`;

  return (
    <HudFrame id={id} aria-labelledby={titleId} className={styles.plate()}>
      <Legend id={titleId}>{title}</Legend>
      <Text className={styles.note()}>{note}</Text>
    </HudFrame>
  );
};
