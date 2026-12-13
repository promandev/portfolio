import type { Locale } from '@portfolio/i18n';
import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);

// Finished addresses, for links that are not the link of this module and for metadata.
export const projectPath = (locale: Locale, slug: string) =>
  getPathname({ locale, href: { pathname: '/projects/[slug]', params: { slug } } });

export const privacyPath = (locale: Locale) => getPathname({ locale, href: '/privacy' });

// The same page in every language, as metadata wants it.
export const alternatesOf = (locale: Locale, pathOf: (locale: Locale) => string) => ({
  canonical: pathOf(locale),
  languages: Object.fromEntries(routing.locales.map((other) => [other, pathOf(other)])),
});
