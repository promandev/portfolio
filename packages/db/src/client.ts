import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

// pg takes these modes to mean verify-full and warns that its next major version will check less.
// Asking for verify-full by name keeps the certificate checked, whatever the address was given with.
const withFullVerification = (connectionString: string) =>
  connectionString.replace(/([?&]sslmode=)(?:prefer|require|verify-ca)(?=&|$)/, '$1verify-full');

export const createDatabase = (connectionString: string) => {
  const pool = new Pool({
    connectionString: withFullVerification(connectionString),
    max: 5,
    idleTimeoutMillis: 5000,
  });
  return { db: drizzle(pool, { schema }), pool };
};

export type Database = ReturnType<typeof createDatabase>['db'];
