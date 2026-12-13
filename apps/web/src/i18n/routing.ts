import { defaultLocale, locales } from '@portfolio/i18n';
import { defineRouting } from 'next-intl/routing';

// The folders have English names; every language shows its own words in the address. The panel is
// not for visitors and keeps one name.
export const routing = defineRouting({
  locales,
  defaultLocale,
  pathnames: {
    '/': '/',
    '/privacy': { es: '/privacidad', en: '/privacy' },
    '/projects/[slug]': { es: '/proyectos/[slug]', en: '/projects/[slug]' },
    '/bridge-access': '/bridge-access',
    '/bridge-control': '/bridge-control',
    '/bridge-control/messages': '/bridge-control/messages',
    '/bridge-control/[section]': '/bridge-control/[section]',
    '/bridge-control/[section]/[id]': '/bridge-control/[section]/[id]',
  },
});
