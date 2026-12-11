import { buttonStyles, HudFrame, ScrambleText, Text } from '@portfolio/shared-ui';
import { getTranslations } from 'next-intl/server';
import { sectionIds } from '@/sections';
import { heroStyles } from './HeroStyles';

export const Hero = async () => {
  const t = await getTranslations('Home');
  const styles = heroStyles();

  return (
    <HudFrame aria-labelledby="hero-name">
      <div className={styles.content()}>
        <Text as="h1" variant="display" id="hero-name">
          {t('name')}
        </Text>
        <Text variant="role" className={styles.role()}>
          <ScrambleText text={t('role')} />
        </Text>
        <Text variant="stack" className={styles.stack()}>
          {t('stack')}
        </Text>
        <Text variant="lead" className={styles.summary()}>
          {t('summary')}
        </Text>
        <Text className={styles.current()}>{t('current')}</Text>
        <Text variant="meta" className={styles.location()}>
          {t('location')}
        </Text>
        <div className={styles.actions()}>
          <a href={`#${sectionIds.projects}`} className={buttonStyles({ tone: 'primary' })}>
            {t('viewProjects')}
          </a>
          <a href={`#${sectionIds.serviceRecord}`} className={buttonStyles({ tone: 'secondary' })}>
            {t('serviceRecord')}
          </a>
        </div>
      </div>
    </HudFrame>
  );
};
