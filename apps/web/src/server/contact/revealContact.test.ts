import { describe, expect, it, vi } from 'vitest';
import { memoryRateLimiter } from '../rateLimit/memoryRateLimiter';
import { limits } from '../rateLimit/RateLimiter';
import { revealContact } from './revealContact';

const setup = (now = () => 0) => {
  const contact = vi.fn(() => ({ email: 'owner@example.com', phone: 'test-phone' }));
  return { limiter: memoryRateLimiter(now), contact };
};

describe('revealContact', () => {
  it('hands the details to a request from the site itself', async () => {
    const result = await revealContact({ sameOrigin: true, visitor: 'a' }, setup());

    expect(result).toEqual({
      status: 200,
      contact: { email: 'owner@example.com', phone: 'test-phone' },
    });
  });

  it('refuses other origins without even reading the details', async () => {
    const dependencies = setup();
    const result = await revealContact({ sameOrigin: false, visitor: 'a' }, dependencies);

    expect(result.status).toBe(403);
    expect(dependencies.contact).not.toHaveBeenCalled();
  });

  it('stops a visitor at their limit and lets them back when the window ends', async () => {
    let time = 0;
    const dependencies = setup(() => time);
    const ask = () => revealContact({ sameOrigin: true, visitor: 'a' }, dependencies);

    for (let call = 0; call < limits.revealPerVisitor.limit; call += 1) await ask();
    expect(await ask()).toEqual({ status: 429, retryAfterSeconds: 3600 });

    time = 3600 * 1000;
    expect((await ask()).status).toBe(200);
  });

  it('closes for the day once everybody together reaches the cap', async () => {
    const dependencies = setup();
    for (let visitor = 0; visitor < limits.revealPerDay.limit; visitor += 1) {
      await revealContact({ sameOrigin: true, visitor: String(visitor) }, dependencies);
    }

    const result = await revealContact({ sameOrigin: true, visitor: 'new' }, dependencies);
    expect(result.status).toBe(429);
  });
});
