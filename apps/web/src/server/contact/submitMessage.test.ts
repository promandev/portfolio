import { describe, expect, it, vi } from 'vitest';
import { memoryRateLimiter } from '../rateLimit/memoryRateLimiter';
import { limits } from '../rateLimit/RateLimiter';
import { submitMessage, type Submission, type SubmitDependencies } from './submitMessage';

const valid: Submission = {
  name: ' Ada ',
  email: 'ada@example.com',
  message: 'Hello',
  website: '',
  token: 'good',
  locale: 'en',
  visitor: 'hash',
};

const setup = () => ({
  limiter: memoryRateLimiter(() => 0),
  isTokenValid: (token: string) => token === 'good',
  save: vi.fn<SubmitDependencies['save']>(() => Promise.resolve()),
  notify: vi.fn<SubmitDependencies['notify']>(() => Promise.resolve()),
  report: vi.fn(),
});

describe('submitMessage', () => {
  it('stores a trimmed message with the hash of the address, and notifies', async () => {
    const dependencies = setup();

    expect(await submitMessage(valid, dependencies)).toEqual({ status: 'sent' });
    const stored = {
      name: 'Ada',
      email: 'ada@example.com',
      message: 'Hello',
      locale: 'en',
      ipHash: 'hash',
    };
    expect(dependencies.save).toHaveBeenCalledWith(stored);
    expect(dependencies.notify).toHaveBeenCalledWith(stored);
  });

  it('pretends to accept what the honeypot caught', async () => {
    const dependencies = setup();
    const result = await submitMessage({ ...valid, website: 'spam' }, dependencies);

    expect(result).toEqual({ status: 'sent' });
    expect(dependencies.save).not.toHaveBeenCalled();
  });

  it('names what is wrong with each field', async () => {
    const result = await submitMessage(
      { ...valid, name: '  ', email: 'nope', message: 'x'.repeat(4001) },
      setup(),
    );

    expect(result).toEqual({
      status: 'invalid',
      errors: { name: 'required', email: 'email', message: 'tooLong' },
    });
  });

  it('turns away a form posted too fast or without a token', async () => {
    const dependencies = setup();
    const result = await submitMessage({ ...valid, token: 'forged' }, dependencies);

    expect(result).toEqual({ status: 'error', error: 'tooFast' });
    expect(dependencies.save).not.toHaveBeenCalled();
  });

  it('limits how much one visitor can send', async () => {
    const dependencies = setup();
    for (let call = 0; call < limits.messagePerVisitor.limit; call += 1) {
      await submitMessage(valid, dependencies);
    }

    expect(await submitMessage(valid, dependencies)).toEqual({
      status: 'error',
      error: 'limited',
    });
  });

  it('keeps the message when the notification fails', async () => {
    const dependencies = setup();
    dependencies.notify.mockRejectedValue(new Error('down'));

    expect(await submitMessage(valid, dependencies)).toEqual({ status: 'sent' });
    expect(dependencies.report).toHaveBeenCalledOnce();
  });

  it('stops notifying, but not storing, past the daily cap', async () => {
    const dependencies = setup();
    const sends = limits.notificationPerDay.limit + 1;
    for (let call = 0; call < sends; call += 1) {
      await submitMessage({ ...valid, visitor: String(call) }, dependencies);
    }

    expect(dependencies.save).toHaveBeenCalledTimes(sends);
    expect(dependencies.notify).toHaveBeenCalledTimes(limits.notificationPerDay.limit);
  });
});
