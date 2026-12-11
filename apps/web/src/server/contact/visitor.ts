import { createHmac } from 'node:crypto';

// Vercel sets x-real-ip itself, so a visitor cannot choose it there.
export const visitorAddress = (headers: Headers) =>
  headers.get('x-real-ip') ?? headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';

export const hashAddress = (address: string, secret: string) =>
  createHmac('sha256', secret).update(address).digest('hex');

export const isSameOrigin = (headers: Headers) => {
  const origin = headers.get('origin');
  const host = headers.get('x-forwarded-host') ?? headers.get('host');
  return Boolean(origin && URL.canParse(origin) && new URL(origin).host === host);
};
