import { hasLocale } from 'next-intl';
import { routing } from '@/i18n/routing';
import { downloadCv } from '@/server/cv/downloadCv';
import { cvFileName, readCv } from '@/server/cv/files';
import { hashingEnv } from '@/server/env';
import { hashAddress, isSameOrigin, visitorAddress } from '@/server/contact/visitor';
import { upstashRateLimiter } from '@/server/rateLimit/upstashRateLimiter';

const privateHeaders = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };

// A POST, so that no crawler or prefetch ever takes one of the limited downloads.
export async function POST(request: Request, { params }: RouteContext<'/api/cv/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return new Response(null, { status: 404, headers: privateHeaders });
  }

  const { IP_HASH_SECRET: secret } = hashingEnv();
  const result = await downloadCv(
    {
      sameOrigin: isSameOrigin(request.headers),
      visitor: hashAddress(visitorAddress(request.headers), secret),
    },
    { limiter: upstashRateLimiter(), file: () => readCv(locale) },
  );

  const headers = new Headers(privateHeaders);
  if (result.status !== 200) {
    if (result.status === 429) headers.set('Retry-After', String(result.retryAfterSeconds));
    return new Response(null, { status: result.status, headers });
  }

  headers.set('Content-Type', 'application/pdf');
  headers.set(
    'Content-Disposition',
    `attachment; filename*=UTF-8''${encodeURIComponent(cvFileName[locale])}`,
  );
  return new Response(new Uint8Array(result.file), { headers });
}
