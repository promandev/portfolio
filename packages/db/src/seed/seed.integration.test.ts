import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { fileURLToPath } from 'node:url';
import { Client } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import source from '../../../../perfil-publico.json';
import { createDatabase } from '../client';
import { loadSiteContent } from '../queries/content';
import { seedContent } from './seed';

// Needs a Postgres server: it works on a database of its own, created and dropped here.
const server = process.env.TEST_DATABASE_URL;

describe.skipIf(!server)('seeding a real database', () => {
  const name = `seed_test_${String(process.pid)}`;
  const admin = new Client({ connectionString: server });
  let connection: ReturnType<typeof createDatabase>;

  beforeAll(async () => {
    await admin.connect();
    await admin.query(`create database ${name}`);
    const url = new URL(server ?? '');
    url.pathname = `/${name}`;
    connection = createDatabase(url.href);
    await migrate(connection.db, {
      migrationsFolder: fileURLToPath(new URL('../../migrations', import.meta.url)),
    });
  });

  afterAll(async () => {
    await connection.pool.end();
    await admin.query(`drop database ${name}`);
    await admin.end();
  });

  it('gives the same content however many times it runs', async () => {
    const { db } = connection;

    expect(await seedContent(db, source)).toBe(true);
    const first = await loadSiteContent(db);
    expect(await seedContent(db, source)).toBe(false);
    expect(await loadSiteContent(db)).toEqual(first);
    expect(await seedContent(db, source, { replace: true })).toBe(true);

    const bullets = first.projects.flatMap((project) => project.bullets);
    expect(bullets).toHaveLength(
      source.experience
        .flatMap((employer) => employer.projects)
        .flatMap((project) => project.bullets).length + source.personalProject.bullets.length,
    );
    expect(first.skillGroups.map(({ skills }) => skills.length)).toEqual(
      source.skillGroups.map(({ items }) => items.length),
    );
  });
});
