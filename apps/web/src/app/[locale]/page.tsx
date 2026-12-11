import { getLocale } from 'next-intl/server';
import { Arsenal } from '@/components/Arsenal';
import { Contact } from '@/components/Contact';
import { Hero } from '@/components/Hero';
import { PersonData } from '@/components/PersonData';
import { ProjectBank } from '@/components/ProjectBank';
import { ServiceRecord } from '@/components/ServiceRecord';
import { StatusStrip } from '@/components/StatusStrip';
import { homeStyles } from './pageStyles';

export default async function HomePage() {
  const locale = await getLocale();
  const styles = homeStyles();

  return (
    <div className={styles.page()}>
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
