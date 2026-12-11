import { getTranslations } from 'next-intl/server';
import { Hero } from '@/components/Hero';
import { SectionPlate } from '@/components/SectionPlate';
import { sectionIds } from '@/sections';
import { homeStyles } from './pageStyles';

export default async function HomePage() {
  const t = await getTranslations('Sections');
  const styles = homeStyles();

  return (
    <div className={styles.page()}>
      <div className={styles.firstView()}>
        <Hero />
        <SectionPlate
          id={sectionIds.projects}
          title={t('projects')}
          note={t('pending')}
          material="glass"
        />
      </div>
      <SectionPlate id={sectionIds.serviceRecord} title={t('serviceRecord')} note={t('pending')} />
      <SectionPlate id={sectionIds.arsenal} title={t('arsenal')} note={t('pending')} />
      <SectionPlate id={sectionIds.contact} title={t('contact')} note={t('pending')} />
    </div>
  );
}
