'use server';

import { insertContactMessage } from '@portfolio/db';
import { locales } from '@portfolio/i18n';
import { headers } from 'next/headers';
import { getDatabase } from '../database';
import { hashingEnv } from '../env';
import { upstashRateLimiter } from '../rateLimit/upstashRateLimiter';
import { createFormToken, isFormTokenValid } from './formToken';
import { notifyByEmail } from './notifyByEmail';
import { submitMessage, type FieldName, type SubmitResult } from './submitMessage';
import { hashAddress, visitorAddress } from './visitor';

export type ContactFormState = (SubmitResult & { values: Record<FieldName, string> }) | null;

export const issueFormToken = async () =>
  Promise.resolve(createFormToken(hashingEnv().IP_HASH_SECRET));

export const sendMessage = async (
  _previous: ContactFormState,
  form: FormData,
): Promise<ContactFormState> => {
  const field = (name: string) => {
    const value = form.get(name);
    return typeof value === 'string' ? value : '';
  };
  const values = { name: field('name'), email: field('email'), message: field('message') };

  try {
    const secret = hashingEnv().IP_HASH_SECRET;
    const locale = locales.find((known) => known === field('locale')) ?? locales[0];

    const result = await submitMessage(
      {
        ...values,
        locale,
        website: field('website'),
        token: field('token'),
        visitor: hashAddress(visitorAddress(await headers()), secret),
      },
      {
        limiter: upstashRateLimiter(),
        isTokenValid: (token) => isFormTokenValid(token, secret),
        save: (message) => insertContactMessage(getDatabase(), message),
        notify: notifyByEmail,
        report: console.error,
      },
    );
    return { ...result, values };
  } catch (error) {
    console.error(error);
    return { status: 'error', error: 'failed', values };
  }
};
