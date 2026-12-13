import { HudFrame, Legend, Text } from '@portfolio/shared-ui';
import { getTranslations } from 'next-intl/server';
import { CvDownload } from '@/components/CvDownload';
import { Link } from '@/i18n/navigation';
import { sectionIds } from '@/sections';
import { getSiteContent } from '@/server/content';
import { ContactForm } from './ContactForm';
import { contactStyles } from './Contact.styles';
import { RevealContact } from './RevealContact';

export const Contact = async () => {
  const sections = await getTranslations('Sections');
  const t = await getTranslations('Contact');
  const { profile } = await getSiteContent();
  const styles = contactStyles();
  const titleId = `${sectionIds.contact}-title`;

  return (
    <HudFrame id={sectionIds.contact} aria-labelledby={titleId} className={styles.plate()}>
      <Legend scramble id={titleId}>
        {sections('contact')}
      </Legend>
      <div className={styles.columns()}>
        <div>
          <Text variant="lead">{t('intro')}</Text>
          <RevealContact />
          <CvDownload className={styles.cv()} />
          <p className={styles.noScript()}>{t('noScript')}</p>
          <p className={styles.links()}>
            <a href={profile.linkedinUrl} rel="me noopener" className={styles.link()}>
              {t('linkedin')}
            </a>
            <a href={profile.githubUrl} rel="me noopener" className={styles.link()}>
              {t('github')}
            </a>
            <Link href="/privacy" className={styles.link()}>
              {t('privacy')}
            </Link>
          </p>
        </div>
        <ContactForm />
      </div>
    </HudFrame>
  );
};
