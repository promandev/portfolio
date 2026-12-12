import type { Auth } from './auth';

export type Enrolment = { totpURI: string; backupCodes: string[] };

export type BootstrapInput = {
  email: string;
  password: string;
  // Replaces an account that already exists, with a new password and a new authenticator.
  reset?: boolean;
  // Receives what the authenticator app needs and returns the code the app then shows.
  confirm: (enrolment: Enrolment) => Promise<string>;
};

const cookiesFrom = (headers: Headers) =>
  new Headers({
    cookie: headers
      .getSetCookie()
      .map((cookie) => cookie.split(';')[0] ?? '')
      .join('; '),
  });

// Creates the single account and its authenticator. It runs from a terminal and never from the
// site, so that a leaked password cannot be used to register somebody else's authenticator.
export const bootstrapAdmin = async (
  auth: Auth,
  { email, password, reset = false, confirm }: BootstrapInput,
) => {
  const context = await auth.$context;
  const { minPasswordLength } = context.password.config;
  if (password.length < minPasswordLength) {
    throw new Error(`The password needs at least ${String(minPasswordLength)} characters`);
  }

  const existing = await context.internalAdapter.findUserByEmail(email);
  if (existing) {
    const enrolled = (existing.user as { twoFactorEnabled?: boolean }).twoFactorEnabled;
    // An enrolment that was never confirmed can simply be started again.
    if (enrolled && !reset) throw new Error('The admin already exists. Use --reset to replace it');
    await context.adapter.deleteMany({
      model: 'twoFactor',
      where: [{ field: 'userId', value: existing.user.id }],
    });
    await context.internalAdapter.deleteUserSessions(existing.user.id);
    await context.internalAdapter.deleteAccounts(existing.user.id);
    await context.internalAdapter.deleteUser(existing.user.id);
  }

  const user = await context.internalAdapter.createUser(
    { email, name: 'Admin', emailVerified: true },
    { method: 'email-password' },
  );
  await context.internalAdapter.linkAccount({
    userId: user.id,
    providerId: 'credential',
    accountId: user.id,
    password: await context.password.hash(password),
  });

  try {
    const signIn = await auth.api.signInEmail({ body: { email, password }, returnHeaders: true });
    const headers = cookiesFrom(signIn.headers);
    const enrolment = await auth.api.enableTwoFactor({ body: { password }, headers });
    if (enrolment.method !== 'totp') throw new Error('No authenticator secret was issued');

    const code = await confirm(enrolment);
    await auth.api.verifyTOTP({ body: { code }, headers });
  } finally {
    await context.internalAdapter.deleteUserSessions(user.id);
  }
};
