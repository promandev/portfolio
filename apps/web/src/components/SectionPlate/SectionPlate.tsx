import { HudFrame, Legend, Text } from '@portfolio/shared-ui';
import { sectionPlateStyles } from './SectionPlateStyles';
import type { SectionPlateProps } from './SectionPlateTypes';

export const SectionPlate = ({ id, title, note, material }: SectionPlateProps) => {
  const styles = sectionPlateStyles();
  const titleId = `${id}-title`;

  return (
    <HudFrame id={id} aria-labelledby={titleId} material={material} className={styles.plate()}>
      <Legend id={titleId}>{title}</Legend>
      <Text className={styles.note()}>{note}</Text>
    </HudFrame>
  );
};
