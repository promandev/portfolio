import { Text } from '@portfolio/shared-ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { footerLinkStyles, footerStyles } from './Footer.styles';

export const Footer = async () => {
  const brand = await getTranslations('Brand');
  const t = await getTranslations('Footer');

  return (
    <footer className={footerStyles()}>
      <Text variant="meta">{t('rights', { name: brand('name') })}</Text>
      <Link href="/privacidad" className={footerLinkStyles()}>
        {t('privacy')}
      </Link>
    </footer>
  );
};
