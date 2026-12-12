import { TrenchInterlude } from '@portfolio/shared-ui';
import { getLocale, getTranslations } from 'next-intl/server';
import { Arsenal } from '@/components/Arsenal';
import { Contact } from '@/components/Contact';
import { Hero } from '@/components/Hero';
import { PersonData } from '@/components/PersonData';
import { ProjectBank } from '@/components/ProjectBank';
import { ServiceRecord } from '@/components/ServiceRecord';
import { StatusStrip } from '@/components/StatusStrip';
import { TrenchLayer } from '@/components/Trench';
import { homeStyles } from './page.styles';

export default async function HomePage() {
  const locale = await getLocale();
  const navigation = await getTranslations('Navigation');
  const trench = await getTranslations('Trench');
  const styles = homeStyles();
  const stages = [
    navigation('projects'),
    navigation('serviceRecord'),
    navigation('arsenal'),
    navigation('contact'),
  ];
  const flight = { stages: stages.length, stageLabel: trench('stage') };

  return (
    <div className={styles.page()}>
      <TrenchLayer
        stages={stages}
        stageLabel={trench('stage')}
        rangeLabel={trench('range')}
        lockedLabel={trench('locked')}
        backToTopLabel={trench('backToTop')}
      />
      <PersonData locale={locale} />
      <div className={styles.firstView()}>
        <Hero />
        <ProjectBank />
      </div>
      <StatusStrip />
      <TrenchInterlude {...flight} stage={2} name={stages[1]} />
      <ServiceRecord />
      <TrenchInterlude {...flight} stage={3} name={stages[2]} />
      <Arsenal />
      <TrenchInterlude {...flight} stage={4} />
      <Contact />
    </div>
  );
}
