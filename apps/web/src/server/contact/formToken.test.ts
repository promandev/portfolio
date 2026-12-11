import { describe, expect, it } from 'vitest';
import { createFormToken, isFormTokenValid } from './formToken';

const secret = 'a-secret-of-sixteen-or-more';

describe('form token', () => {
  const token = createFormToken(secret, 1000);

  it('is valid once a person has had time to write', () => {
    expect(isFormTokenValid(token, secret, 1000 + 3000)).toBe(true);
  });

  it('is refused at once, after a day, or when forged', () => {
    expect(isFormTokenValid(token, secret, 1000 + 2999)).toBe(false);
    expect(isFormTokenValid(token, secret, 1000 + 25 * 60 * 60 * 1000)).toBe(false);
    expect(isFormTokenValid(token, 'another-secret-entirely', 10_000)).toBe(false);
    expect(isFormTokenValid(`1.${token.split('.')[1] ?? ''}`, secret, 10_000)).toBe(false);
    expect(isFormTokenValid('', secret, 10_000)).toBe(false);
  });
});
