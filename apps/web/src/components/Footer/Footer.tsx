import { Text } from '@portfolio/shared-ui';
import { getTranslations } from 'next-intl/server';
import { footerStyles } from './FooterStyles';

export const Footer = async () => {
  const brand = await getTranslations('Brand');
  const t = await getTranslations('Footer');

  return (
    <footer className={footerStyles()}>
      <Text variant="meta">{t('rights', { name: brand('name') })}</Text>
    </footer>
  );
};
