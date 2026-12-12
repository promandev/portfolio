import { authSchema, type Database } from '@portfolio/db';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { betterAuth } from 'better-auth/minimal';
import { twoFactor } from 'better-auth/plugins/two-factor';

export type AuthSettings = {
  database: Database;
  secret: string;
  baseURL: string;
  adminEmail: string;
};

// Four hours from the sign-in, however much the panel is used.
export const sessionSeconds = 4 * 60 * 60;

// The paths that complete a sign-in with the second factor.
const secondStepPaths = new Set(['/two-factor/verify-totp', '/two-factor/verify-backup-code']);

export const createAuth = ({ database, secret, baseURL, adminEmail }: AuthSettings) =>
  betterAuth({
    appName: 'Portfolio',
    secret,
    baseURL,
    database: drizzleAdapter(database, { provider: 'pg', schema: authSchema }),
    telemetry: { enabled: false },
    emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 14 },
    session: {
      expiresIn: sessionSeconds,
      disableSessionRefresh: true,
      additionalFields: {
        mfaVerified: { type: 'boolean', defaultValue: false, input: false },
      },
    },
    databaseHooks: {
      // There is one account: nothing can create another.
      user: {
        create: {
          before: (user) => Promise.resolve(user.email.toLowerCase() === adminEmail.toLowerCase()),
        },
      },
      session: {
        create: {
          before: (session, context) =>
            Promise.resolve({
              data: { ...session, mfaVerified: secondStepPaths.has(context?.path ?? '') },
            }),
        },
      },
    },
    advanced: {
      useSecureCookies: true,
      defaultCookieAttributes: { httpOnly: true, secure: true, sameSite: 'strict' },
      // The only addresses kept are the keyed hashes of the contact messages.
      ipAddress: { disableIpTracking: true },
    },
    plugins: [twoFactor({ issuer: 'Portfolio' })],
  });

export type Auth = ReturnType<typeof createAuth>;
