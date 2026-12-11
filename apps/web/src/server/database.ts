import 'server-only';
import { createDatabase, type Database } from '@portfolio/db';
import { attachDatabasePool } from '@vercel/functions';
import { databaseEnv } from './env';

let database: Database | undefined;

export const getDatabase = () => {
  if (!database) {
    const { db, pool } = createDatabase(databaseEnv().DATABASE_URL);
    // Lets Vercel close idle connections before it suspends the function.
    attachDatabasePool(pool);
    database = db;
  }
  return database;
};
