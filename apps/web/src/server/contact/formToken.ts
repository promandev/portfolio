import { createHmac, timingSafeEqual } from 'node:crypto';

const MINIMUM_FILL_MS = 3000;
const LIFETIME_MS = 24 * 60 * 60 * 1000;

const sign = (issuedAt: string, secret: string) =>
  createHmac('sha256', secret).update(`form:${issuedAt}`).digest('base64url');

// Handed out when the visitor starts on the form: a script that posts at once is turned away.
export const createFormToken = (secret: string, now = Date.now()) =>
  `${String(now)}.${sign(String(now), secret)}`;

export const isFormTokenValid = (token: string, secret: string, now = Date.now()) => {
  const [issuedAt = '', signature = ''] = token.split('.');
  const expected = Buffer.from(sign(issuedAt, secret));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;

  const age = now - Number(issuedAt);
  return age >= MINIMUM_FILL_MS && age <= LIFETIME_MS;
};
