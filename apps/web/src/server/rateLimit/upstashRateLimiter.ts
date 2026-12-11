import 'server-only';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { rateLimitEnv } from '../env';
import type { RateLimit, RateLimiter } from './RateLimiter';

export const upstashRateLimiter = (): RateLimiter => {
  const env = rateLimitEnv();
  const redis = new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN });
  const instances = new Map<string, Ratelimit>();

  const instanceFor = ({ name, limit, windowSeconds }: RateLimit) => {
    const existing = instances.get(name);
    if (existing) return existing;

    const created = new Ratelimit({
      redis,
      prefix: `portfolio:${name}`,
      limiter: Ratelimit.fixedWindow(limit, `${String(windowSeconds)} s` as `${number} s`),
      // By default a slow store lets requests through; here it has to answer.
      timeout: 0,
    });
    instances.set(name, created);
    return created;
  };

  return {
    consume: async (limit, key) => {
      const { success, reset } = await instanceFor(limit).limit(key);
      return {
        allowed: success,
        retryAfterSeconds: Math.max(0, Math.ceil((reset - Date.now()) / 1000)),
      };
    },
  };
};
