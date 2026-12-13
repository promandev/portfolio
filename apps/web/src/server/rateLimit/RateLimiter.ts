export type RateLimit = { name: string; limit: number; windowSeconds: number };

export type RateLimiter = {
  consume: (
    limit: RateLimit,
    key: string,
  ) => Promise<{ allowed: boolean; retryAfterSeconds: number }>;
};

const hour = 60 * 60;
const day = 24 * hour;

// Generous per visitor, since an office of recruiters shares one address, and capped per day
// overall so that nobody can run up the free tiers.
export const limits = {
  revealPerVisitor: { name: 'reveal-visitor', limit: 10, windowSeconds: hour },
  revealPerDay: { name: 'reveal-day', limit: 300, windowSeconds: day },
  cvPerVisitor: { name: 'cv-visitor', limit: 10, windowSeconds: hour },
  cvPerDay: { name: 'cv-day', limit: 300, windowSeconds: day },
  messagePerVisitor: { name: 'message-visitor', limit: 5, windowSeconds: hour },
  messagePerDay: { name: 'message-day', limit: 100, windowSeconds: day },
  signInPerVisitor: { name: 'sign-in-visitor', limit: 5, windowSeconds: 15 * 60 },
  codePerVisitor: { name: 'code-visitor', limit: 5, windowSeconds: 15 * 60 },
  notificationPerDay: { name: 'notification-day', limit: 20, windowSeconds: day },
} satisfies Record<string, RateLimit>;

// The visitor's limit goes first, so one abuser cannot use up the daily allowance.
export const consumeAll = async (limiter: RateLimiter, checks: [RateLimit, string][]) => {
  for (const [limit, key] of checks) {
    const result = await limiter.consume(limit, key);
    if (!result.allowed) return result;
  }
  return { allowed: true, retryAfterSeconds: 0 };
};
