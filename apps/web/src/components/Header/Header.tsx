import { SectionNav, SiteHeader } from '@portfolio/shared-ui';
import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { LanguageLinks, LanguageSwitcher } from '@/components/LanguageSwitcher';
import { getPathname } from '@/i18n/navigation';
import { sectionIds } from '@/sections';

const navigationOrder = ['serviceRecord', 'projects', 'arsenal', 'contact'] as const;

export const Header = async () => {
  const locale = await getLocale();
  const brand = await getTranslations('Brand');
  const t = await getTranslations('Navigation');
  const homeHref = getPathname({ locale, href: '/' });

  const items = navigationOrder.map((section) => ({
    key: section,
    label: t(section),
    href: `${homeHref}#${sectionIds[section]}`,
  }));

  return (
    <SiteHeader
      homeHref={homeHref}
      shortName={brand('short')}
      fullName={brand('name')}
      navigation={<SectionNav label={t('label')} menuLabel={t('menu')} items={items} />}
      tools={
        <Suspense fallback={<LanguageLinks pathname="/" />}>
          <LanguageSwitcher />
        </Suspense>
      }
    />
  );
};
