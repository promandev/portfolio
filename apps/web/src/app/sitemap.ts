import type { MetadataRoute } from 'next';
import type { Locale } from '@portfolio/i18n';
import { getPathname, privacyPath, projectPath } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { getSiteContent } from '@/server/content';
import { siteUrl } from '@/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getSiteContent();
  const pages: ((locale: Locale) => string)[] = [
    (locale) => getPathname({ locale, href: '/' }),
    privacyPath,
    ...projects.map(
      ({ slug }) =>
        (locale: Locale) =>
          projectPath(locale, slug),
    ),
  ];
  const address = (path: string) => new URL(path, siteUrl).href;

  return pages.flatMap((pathOf) => {
    const languages = Object.fromEntries(
      routing.locales.map((locale) => [locale, address(pathOf(locale))]),
    );
    return routing.locales.map((locale) => ({
      url: address(pathOf(locale)),
      alternates: { languages },
    }));
  });
}
