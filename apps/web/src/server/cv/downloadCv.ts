import { consumeAll, limits, type RateLimiter } from '../rateLimit/RateLimiter';

type Request = { sameOrigin: boolean; visitor: string };

type Dependencies = {
  limiter: RateLimiter;
  file: () => Promise<Uint8Array>;
};

// The CV carries the email and the phone, so it is handed out like them: on request, with limits.
export const downloadCv = async (
  { sameOrigin, visitor }: Request,
  { limiter, file }: Dependencies,
) => {
  if (!sameOrigin) return { status: 403 as const };

  const { allowed, retryAfterSeconds } = await consumeAll(limiter, [
    [limits.cvPerVisitor, visitor],
    [limits.cvPerDay, 'all'],
  ]);
  if (!allowed) return { status: 429 as const, retryAfterSeconds };

  return { status: 200 as const, file: await file() };
};
