import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { fileURLToPath } from 'node:url';
import { createDatabase } from '../client';

// Migrations need a direct connection: poolers break the locks they take.
const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set.');

const { db, pool } = createDatabase(url);
await migrate(db, {
  migrationsFolder: fileURLToPath(new URL('../../migrations', import.meta.url)),
});
await pool.end();
console.log('Database migrated.');
