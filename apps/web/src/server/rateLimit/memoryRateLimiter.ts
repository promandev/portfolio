import type { RateLimiter } from './RateLimiter';

// A fixed window kept in memory: for tests, since serverless instances share nothing.
export const memoryRateLimiter = (now: () => number = Date.now): RateLimiter => {
  const windows = new Map<string, { count: number; endsAt: number }>();

  return {
    consume: ({ name, limit, windowSeconds }, key) => {
      const id = `${name}:${key}`;
      let window = windows.get(id);
      if (!window || window.endsAt <= now()) {
        window = { count: 0, endsAt: now() + windowSeconds * 1000 };
        windows.set(id, window);
      }
      window.count += 1;

      return Promise.resolve({
        allowed: window.count <= limit,
        retryAfterSeconds: Math.ceil((window.endsAt - now()) / 1000),
      });
    },
  };
};
