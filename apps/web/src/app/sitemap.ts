import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getSiteContent } from '@/server/content';
import { siteUrl } from '@/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getSiteContent();
  const paths = ['', '/privacidad', ...projects.map(({ slug }) => `/proyectos/${slug}`)];
  const address = (locale: string, path: string) => new URL(`/${locale}${path}`, siteUrl).href;

  return paths.flatMap((path) => {
    const languages = Object.fromEntries(
      routing.locales.map((locale) => [locale, address(locale, path)]),
    );
    return routing.locales.map((locale) => ({
      url: address(locale, path),
      alternates: { languages },
    }));
  });
}
