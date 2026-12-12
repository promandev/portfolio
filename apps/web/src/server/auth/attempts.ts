import 'server-only';
import { isAPIError } from 'better-auth/api';
import { getAuth } from './auth';
import type { Attempt } from './signIn';

// A refusal comes back as an API error; anything else is a failure of ours and is thrown.
const refusal = (error: unknown): Attempt => {
  if (!isAPIError(error)) throw error;
  const code = error.body?.code;
  if (code === 'ACCOUNT_TEMPORARILY_LOCKED') return { refused: 'locked' };

  const expired =
    code === 'INVALID_TWO_FACTOR_COOKIE' || code === 'TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE';
  return { refused: expired ? 'expired' : 'invalid' };
};

export const passwordAttempt =
  (headers: Headers) =>
  async (input: { email: string; password: string }): Promise<Attempt> => {
    const auth = getAuth();
    try {
      const { headers: answered, response } = await auth.api.signInEmail({
        body: input,
        headers,
        returnHeaders: true,
      });
      if ('twoFactorRedirect' in response) return { cookies: answered.getSetCookie() };

      // An account without an authenticator gets no session.
      const context = await auth.$context;
      await context.internalAdapter.deleteSession(response.token);
      return { refused: 'invalid' };
    } catch (error) {
      return refusal(error);
    }
  };

export const codeAttempt =
  (headers: Headers) =>
  async ({ code }: { code: string }): Promise<Attempt> => {
    const { api } = getAuth();
    const options = { body: { code }, headers, returnHeaders: true } as const;
    try {
      // Six digits come from the authenticator; anything else is a backup code.
      const answered = /^\d{6}$/.test(code)
        ? await api.verifyTOTP(options)
        : await api.verifyBackupCode(options);
      return { cookies: answered.headers.getSetCookie() };
    } catch (error) {
      return refusal(error);
    }
  };
