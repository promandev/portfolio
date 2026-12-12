import { describe, expect, it } from 'vitest';
import { isAdminSession } from './isAdminSession';

const admin = 'admin@portfolio.test';
const candidate = (session: boolean, factor: boolean, email = admin) => ({
  session: { mfaVerified: session },
  user: { email, twoFactorEnabled: factor },
});

describe('isAdminSession', () => {
  it('accepts the admin after the second factor, whatever the case of the address', () => {
    expect(isAdminSession(candidate(true, true), admin)).toBe(true);
    expect(isAdminSession(candidate(true, true, 'Admin@Portfolio.test'), admin)).toBe(true);
  });

  it('rejects a session opened without the second factor', () => {
    expect(isAdminSession(candidate(false, true), admin)).toBe(false);
    expect(isAdminSession(candidate(true, false), admin)).toBe(false);
  });

  it('rejects any other address, and no session at all', () => {
    expect(isAdminSession(candidate(true, true, 'other@portfolio.test'), admin)).toBe(false);
    expect(isAdminSession(null, admin)).toBe(false);
  });
});
