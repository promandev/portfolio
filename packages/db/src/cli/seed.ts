import { readFile } from 'node:fs/promises';
import { createDatabase } from '../client';
import { seedContent } from '../seed/seed';

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set.');

const file = new URL('../../../../perfil-publico.json', import.meta.url);
const source: unknown = JSON.parse(await readFile(file, 'utf8'));

const { db, pool } = createDatabase(url);
const written = await seedContent(db, source, { replace: process.argv.includes('--force') });
await pool.end();
console.log(
  written ? 'Content seeded.' : 'The database already has content: use --force to replace it.',
);
