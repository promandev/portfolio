import { buttonStyles, HudFrame, ScrambleText, StatusLamp, Text } from '@portfolio/shared-ui';
import { getLocale, getTranslations } from 'next-intl/server';
import { CvDownload } from '@/components/CvDownload';
import { sentences } from '@/content/format';
import { Link } from '@/i18n/navigation';
import { sectionIds } from '@/sections';
import { getSiteContent } from '@/server/content';
import { heroStyles } from './Hero.styles';

export const Hero = async () => {
  const locale = await getLocale();
  const t = await getTranslations('Home');
  const { profile, headline, summary, projects } = await getSiteContent();
  const [role = '', ...stack] = headline[locale].split(' | ');
  const [introduction, current] = sentences(summary[locale], 2);
  const featured = projects[0];
  const styles = heroStyles({ available: profile.available });

  return (
    <HudFrame aria-labelledby="hero-name">
      <div className={styles.content()}>
        <Text as="h1" variant="display" id="hero-name">
          {profile.name}
        </Text>
        <Text variant="role" className={styles.role()}>
          <ScrambleText text={role} />
        </Text>
        <Text variant="stack" className={styles.stack()}>
          {stack.join(' | ')}
        </Text>
        <Text variant="lead" className={styles.summary()}>
          {introduction}
        </Text>
        <Text className={styles.current()}>{current}</Text>
        <p className={styles.status()}>
          <StatusLamp tone={profile.available ? 'now' : 'idle'} />
          <span className={styles.availability()}>
            {profile.available ? t('available') : t('unavailable')}
          </span>
          <span className={styles.location()}>{profile.location[locale]}</span>
        </p>
        <div className={styles.actions()}>
          {featured && (
            <Link
              href={{ pathname: '/projects/[slug]', params: { slug: featured.slug } }}
              scroll={false}
              className={buttonStyles({ tone: 'primary' })}
            >
              {t('openProject', { client: featured.client[locale] })}
            </Link>
          )}
          <a href={`#${sectionIds.serviceRecord}`} className={buttonStyles({ tone: 'secondary' })}>
            {t('serviceRecord')}
          </a>
          <CvDownload />
        </div>
      </div>
    </HudFrame>
  );
};
