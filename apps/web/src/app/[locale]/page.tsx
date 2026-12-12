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

  return (
    <div className={styles.page()}>
      <TrenchLayer
        stages={[
          navigation('projects'),
          navigation('serviceRecord'),
          navigation('arsenal'),
          navigation('contact'),
        ]}
        stageLabel={trench('stage')}
        advanceLabel={trench('advance')}
        lockedLabel={trench('locked')}
      />
      <PersonData locale={locale} />
      <div className={styles.firstView()}>
        <Hero />
        <ProjectBank />
      </div>
      <StatusStrip />
      <ServiceRecord />
      <Arsenal />
      <Contact />
    </div>
  );
}
