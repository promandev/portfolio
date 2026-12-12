import { describe, expect, it, vi } from 'vitest';
import { memoryRateLimiter } from '../rateLimit/memoryRateLimiter';
import { checkCode, checkPassword, type Attempt } from './signIn';

const body = { email: 'admin@portfolio.test', password: 'a long enough password' };
const request = { sameOrigin: true, visitor: 'one', body };
const accepting = () =>
  vi.fn((): Promise<Attempt> => Promise.resolve({ cookies: ['session=value'] }));

describe('checkPassword', () => {
  it('passes the cookies of an accepted attempt on', async () => {
    const result = await checkPassword(request, {
      limiter: memoryRateLimiter(),
      attempt: accepting(),
    });

    expect(result).toEqual({ status: 200, cookies: ['session=value'] });
  });

  it('locks a visitor out on the sixth attempt, without asking the service', async () => {
    const limiter = memoryRateLimiter(() => 0);
    const attempt = vi.fn((): Promise<Attempt> => Promise.resolve({ refused: 'invalid' }));

    for (let index = 0; index < 5; index += 1) {
      const result = await checkPassword(request, { limiter, attempt });
      expect(result.status).toBe(401);
    }

    const result = await checkPassword(request, { limiter, attempt });
    expect(result).toEqual({ status: 429, error: 'locked', retryAfterSeconds: 900 });
    expect(attempt).toHaveBeenCalledTimes(5);
  });

  it('refuses another origin and a body that is not a sign in', async () => {
    const limiter = memoryRateLimiter();
    const attempt = accepting();

    await expect(
      checkPassword({ ...request, sameOrigin: false }, { limiter, attempt }),
    ).resolves.toMatchObject({ status: 403 });
    await expect(
      checkPassword({ ...request, body: { email: 'nobody' } }, { limiter, attempt }),
    ).resolves.toMatchObject({ status: 400 });
    expect(attempt).not.toHaveBeenCalled();
  });
});

describe('checkCode', () => {
  it('counts apart from the password step', async () => {
    const limiter = memoryRateLimiter();
    const dependencies = { limiter, attempt: accepting() };
    for (let index = 0; index < 6; index += 1) await checkPassword(request, dependencies);

    const result = await checkCode({ ...request, body: { code: '123456' } }, dependencies);
    expect(result.status).toBe(200);
  });

  it('says when the account is locked', async () => {
    const result = await checkCode(
      { ...request, body: { code: '123456' } },
      { limiter: memoryRateLimiter(), attempt: () => Promise.resolve({ refused: 'locked' }) },
    );

    expect(result).toMatchObject({ status: 429, error: 'locked' });
  });
});
