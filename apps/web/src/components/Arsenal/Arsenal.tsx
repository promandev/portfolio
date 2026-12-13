import { Legend, SubsystemPlate } from '@portfolio/shared-ui';
import { getLocale, getTranslations } from 'next-intl/server';
import { sectionIds } from '@/sections';
import { getSiteContent } from '@/server/content';
import { arsenalStyles } from './Arsenal.styles';

export const Arsenal = async () => {
  const locale = await getLocale();
  const sections = await getTranslations('Sections');
  const { skillGroups } = await getSiteContent();
  const styles = arsenalStyles();
  const titleId = `${sectionIds.arsenal}-title`;

  return (
    <section id={sectionIds.arsenal} aria-labelledby={titleId} className={styles.section()}>
      <Legend scramble id={titleId} className={styles.title()}>
        {sections('arsenal')}
      </Legend>
      <div className={styles.grid()}>
        {skillGroups.map((group) => (
          <SubsystemPlate
            key={group.id}
            titleId={`skills-${group.id}`}
            title={group.label[locale]}
            items={group.skills.map(({ label }) => label[locale])}
          />
        ))}
      </div>
    </section>
  );
};
