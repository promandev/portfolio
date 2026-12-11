import { defaultLocale, locales } from '@portfolio/i18n';
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({ locales, defaultLocale });
