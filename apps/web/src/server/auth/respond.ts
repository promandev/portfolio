import 'server-only';
import { hashAddress, isSameOrigin, visitorAddress } from '../contact/visitor';
import { hashingEnv } from '../env';
import type { RateLimiter } from '../rateLimit/RateLimiter';
import { upstashRateLimiter } from '../rateLimit/upstashRateLimiter';
import type { BridgeResult, StepRequest } from './signIn';

export const privateHeaders = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };

type Step = (request: StepRequest, dependencies: { limiter: RateLimiter }) => Promise<BridgeResult>;

// Turns a request into what a step of the sign-in needs, and its result into a response.
export const respond = async (request: Request, step: Step) => {
  const headers = new Headers(privateHeaders);
  try {
    const body: unknown = await request.json().catch(() => null);
    const result = await step(
      {
        sameOrigin: isSameOrigin(request.headers),
        visitor: hashAddress(visitorAddress(request.headers), hashingEnv().IP_HASH_SECRET),
        body,
      },
      { limiter: upstashRateLimiter() },
    );

    if (result.status === 200) {
      for (const cookie of result.cookies) headers.append('Set-Cookie', cookie);
      return Response.json(null, { headers });
    }
    if (result.status === 429) headers.set('Retry-After', String(result.retryAfterSeconds));
    return Response.json({ error: result.error }, { status: result.status, headers });
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'failed' }, { status: 500, headers });
  }
};
