import en from '../messages/en.json' with { type: 'json' };
import es from '../messages/es.json' with { type: 'json' };

export const locales = ['es', 'en'] as const;

export type Locale = (typeof locales)[number];

export type Messages = typeof es;

export const defaultLocale: Locale = 'es';

export const messages: Record<Locale, Messages> = { es, en };
