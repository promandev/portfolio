import { messages } from '@portfolio/i18n';
import { notFound } from 'next/navigation';
import * as rootParams from 'next/root-params';
import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ locale: explicitLocale }) => {
  const requested = explicitLocale ?? (await rootParams.locale());
  if (!hasLocale(routing.locales, requested)) notFound();

  return { locale: requested, messages: messages[requested] };
});
