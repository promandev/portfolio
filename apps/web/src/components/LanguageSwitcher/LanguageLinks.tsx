import { SegmentedLinks } from '@portfolio/shared-ui';
import { useLocale, useTranslations } from 'next-intl';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import type { Href, LanguageLinksProps } from './LanguageSwitcher.types';

export const LanguageLinks = ({ pathname, params = {} }: LanguageLinksProps) => {
  const currentLocale = useLocale();
  const t = useTranslations('LanguageSwitcher');
  // An address outside the known pages comes back as it is, in every language.
  const href = { pathname, params } as Href;

  const items = routing.locales.map((locale) => ({
    key: locale,
    text: locale.toUpperCase(),
    name: t(locale),
    href: getPathname({ locale, href }),
    lang: locale,
    current: locale === currentLocale,
  }));

  return <SegmentedLinks label={t('label')} items={items} />;
};
