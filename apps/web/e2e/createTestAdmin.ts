import { bootstrapAdmin, createAuth } from '@portfolio/auth';
import { createDatabase } from '@portfolio/db';
import { generate } from 'otplib';
import { testAdmin, testAuth } from './adminValues';

// The account is made anew on every run, with the same code path as `pnpm admin:bootstrap`.
// What the authenticator app would hold reaches the tests through the environment.
export async function createTestAdmin() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('The database is missing for the e2e run');
  if (!['127.0.0.1', 'localhost'].includes(new URL(databaseUrl).hostname)) {
    throw new Error('Refusing to create a test admin in a database that is not local');
  }

  const { db, pool } = createDatabase(databaseUrl);
  const auth = createAuth({ database: db, adminEmail: testAdmin.email, ...testAuth });
  try {
    await bootstrapAdmin(auth, {
      ...testAdmin,
      reset: true,
      confirm: async ({ totpURI, backupCodes }) => {
        const secret = new URL(totpURI).searchParams.get('secret') ?? '';
        process.env.E2E_TOTP_SECRET = secret;
        process.env.E2E_BACKUP_CODES = backupCodes.join(' ');
        return generate({ secret });
      },
    });
  } finally {
    await pool.end();
  }
}
