import { createDatabase } from '@portfolio/db';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { createAuth } from '../auth';
import { bootstrapAdmin } from '../bootstrapAdmin';

const required = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
};

// One reader for every question. A hidden answer is read without echoing it.
let muted = false;
const output = new Writable({
  write: (chunk: Buffer, _encoding, done) => {
    if (!muted) process.stdout.write(chunk);
    done();
  },
});
const terminal = createInterface({ input: process.stdin, output, terminal: true });

const ask = async (question: string, hidden = false) => {
  const answer = terminal.question(question);
  muted = hidden;
  const value = await answer;
  muted = false;
  if (hidden) process.stdout.write('\n');
  return value.trim();
};

const email = required('ADMIN_EMAIL');
const { db, pool } = createDatabase(required('DATABASE_URL'));
const auth = createAuth({
  database: db,
  secret: required('BETTER_AUTH_SECRET'),
  baseURL: required('BETTER_AUTH_URL'),
  adminEmail: email,
});

try {
  console.log(`Admin account: ${email}`);
  const password = await ask('New password (14 characters or more): ', true);
  if (password !== (await ask('Repeat it: ', true))) throw new Error('The passwords differ');

  await bootstrapAdmin(auth, {
    email,
    password,
    reset: process.argv.includes('--reset'),
    confirm: async ({ totpURI, backupCodes }) => {
      const key = new URL(totpURI).searchParams.get('secret') ?? '';
      console.log('\nAdd this key to your authenticator app (time based, 6 digits):\n');
      console.log(`  ${key.match(/.{1,4}/g)?.join(' ') ?? key}\n`);
      console.log('Backup codes, shown only now. Keep them somewhere safe:\n');
      console.log(`  ${backupCodes.join('\n  ')}\n`);
      return ask('Code from the app: ');
    },
  });
  console.log('Done: the account is ready.');
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  terminal.close();
  await pool.end();
}
