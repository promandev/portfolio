import { contactEnv, hashingEnv } from '@/server/env';
import { revealContact } from '@/server/contact/revealContact';
import { hashAddress, isSameOrigin, visitorAddress } from '@/server/contact/visitor';
import { upstashRateLimiter } from '@/server/rateLimit/upstashRateLimiter';

const privateHeaders = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };

// The only door to the email and the phone: they are in no page, script or prerendered data.
export async function POST(request: Request) {
  const { IP_HASH_SECRET: secret } = hashingEnv();

  const result = await revealContact(
    {
      sameOrigin: isSameOrigin(request.headers),
      visitor: hashAddress(visitorAddress(request.headers), secret),
    },
    {
      limiter: upstashRateLimiter(),
      contact: () => {
        const env = contactEnv();
        return { email: env.CONTACT_EMAIL, phone: env.CONTACT_PHONE };
      },
    },
  );

  const headers = new Headers(privateHeaders);
  if (result.status === 429) headers.set('Retry-After', String(result.retryAfterSeconds));

  return Response.json(result.status === 200 ? result.contact : null, {
    status: result.status,
    headers,
  });
}
