import { consumeAll, limits, type RateLimiter } from '../rateLimit/RateLimiter';

type Request = { sameOrigin: boolean; visitor: string };

type Dependencies = {
  limiter: RateLimiter;
  contact: () => { email: string; phone: string };
};

export const revealContact = async (
  { sameOrigin, visitor }: Request,
  { limiter, contact }: Dependencies,
) => {
  if (!sameOrigin) return { status: 403 as const };

  const { allowed, retryAfterSeconds } = await consumeAll(limiter, [
    [limits.revealPerVisitor, visitor],
    [limits.revealPerDay, 'all'],
  ]);
  if (!allowed) return { status: 429 as const, retryAfterSeconds };

  return { status: 200 as const, contact: contact() };
};
