import { describe, expect, it, vi } from 'vitest';
import { memoryRateLimiter } from '../rateLimit/memoryRateLimiter';
import { limits } from '../rateLimit/RateLimiter';
import { downloadCv } from './downloadCv';

const pdf = new Uint8Array([37, 80, 68, 70]);

const setup = () => ({
  limiter: memoryRateLimiter(() => 0),
  file: vi.fn(() => Promise.resolve(pdf)),
});

describe('downloadCv', () => {
  it('hands the file to a request from the site itself', async () => {
    const result = await downloadCv({ sameOrigin: true, visitor: 'a' }, setup());

    expect(result).toEqual({ status: 200, file: pdf });
  });

  it('refuses other origins without opening the file', async () => {
    const dependencies = setup();
    const result = await downloadCv({ sameOrigin: false, visitor: 'a' }, dependencies);

    expect(result.status).toBe(403);
    expect(dependencies.file).not.toHaveBeenCalled();
  });

  it('stops a visitor at their limit, apart from the limit to see the contact', async () => {
    const dependencies = setup();
    const ask = () => downloadCv({ sameOrigin: true, visitor: 'a' }, dependencies);

    for (let call = 0; call < limits.cvPerVisitor.limit; call += 1) await ask();
    expect(await ask()).toEqual({ status: 429, retryAfterSeconds: 3600 });
    expect(dependencies.file).toHaveBeenCalledTimes(limits.cvPerVisitor.limit);
  });
});
