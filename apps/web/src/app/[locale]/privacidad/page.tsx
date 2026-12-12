import { HudFrame, Legend, Text } from '@portfolio/shared-ui';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Backdrop } from '@/components/Backdrop';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { getSiteContent } from '@/server/content';
import { privacyStyles } from './page.styles';

const topics = [
  'controller',
  'data',
  'purpose',
  'processors',
  'retention',
  'rights',
  'storage',
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations('Metadata');
  const { profile } = await getSiteContent();

  return {
    title: `${t('privacyTitle')} · ${profile.name}`,
    description: t('privacyDescription'),
    alternates: {
      canonical: `/${locale}/privacidad`,
      languages: Object.fromEntries(
        routing.locales.map((other) => [other, `/${other}/privacidad`]),
      ),
    },
  };
}

export default async function PrivacyPage() {
  const t = await getTranslations('Privacy');
  const { profile } = await getSiteContent();
  const styles = privacyStyles();

  return (
    <>
      <Backdrop />
      <HudFrame as="article" aria-labelledby="privacy-title" className={styles.plate()}>
        <Legend as="h2" id="privacy-title">
          {t('title')}
        </Legend>
        <div className={styles.topics()}>
          {topics.map((topic) => (
            <section key={topic}>
              <h3 className={styles.heading()}>{t(`${topic}Title`)}</h3>
              <Text className={styles.body()}>{t(topic, { name: profile.name })}</Text>
            </section>
          ))}
          <Link href="/" className={styles.back()}>
            {t('back')}
          </Link>
        </div>
      </HudFrame>
    </>
  );
}
