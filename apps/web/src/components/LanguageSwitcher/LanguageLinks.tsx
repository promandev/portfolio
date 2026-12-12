import { SegmentedLinks } from '@portfolio/shared-ui';
import { useLocale, useTranslations } from 'next-intl';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import type { LanguageLinksProps } from './LanguageSwitcher.types';

export const LanguageLinks = ({ pathname }: LanguageLinksProps) => {
  const currentLocale = useLocale();
  const t = useTranslations('LanguageSwitcher');

  const items = routing.locales.map((locale) => ({
    key: locale,
    text: locale.toUpperCase(),
    name: t(locale),
    href: getPathname({ locale, href: pathname }),
    lang: locale,
    current: locale === currentLocale,
  }));

  return <SegmentedLinks label={t('label')} items={items} />;
};
