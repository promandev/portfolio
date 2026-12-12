import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { fileURLToPath } from 'node:url';
import { Client } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import source from '../../../../../perfil-publico.json';
import { createDatabase } from '../../client';
import { seedContent } from '../../seed/seed';
import { loadSiteContent } from '../content';
import { employerStore, projectStore, skillGroupStore, type ProjectData } from './stores';

// Needs a Postgres server: it works on a database of its own, created and dropped here.
const server = process.env.TEST_DATABASE_URL;

const text = (value: string) => ({ es: `${value} es`, en: value });

const project: ProjectData = {
  employerId: null,
  client: text('A new one'),
  role: null,
  subtitle: null,
  period: { start: { year: 2026 }, end: null },
  stack: [],
  demoUrl: null,
  repositoryUrl: null,
  bullets: [{ sourceRef: null, text: text('Did a thing'), tags: ['react'] }],
};

describe.skipIf(!server)('editing a real database', () => {
  const name = `admin_test_${String(process.pid)}`;
  const admin = new Client({ connectionString: server });
  let connection: ReturnType<typeof createDatabase>;

  beforeAll(async () => {
    await admin.connect();
    await admin.query(`create database ${name}`);
    const url = new URL(server ?? '');
    url.pathname = `/${name}`;
    connection = createDatabase(url.href);
    await migrate(connection.db, {
      migrationsFolder: fileURLToPath(new URL('../../../migrations', import.meta.url)),
    });
    await seedContent(connection.db, source);
  });

  afterAll(async () => {
    await connection.pool.end();
    await admin.query(`drop database ${name}`);
    await admin.end();
  });

  it('creates, edits, moves, hides and deletes a project', async () => {
    const { db } = connection;
    const slugs = async () => (await loadSiteContent(db)).projects.map(({ slug }) => slug);
    const before = await slugs();

    const slug = await projectStore.create(db, project);
    expect(await slugs()).toEqual([...before, slug]);

    const created = await projectStore.read(db, slug);
    const [bullet] = created?.bullets ?? [];
    expect(bullet?.sourceRef).toMatch(/^cms-/);

    await projectStore.save(db, slug, {
      ...project,
      bullets: [{ sourceRef: bullet?.sourceRef ?? null, text: text('Did more'), tags: [] }],
    });
    const edited = await projectStore.read(db, slug);
    expect(edited?.bullets).toMatchObject([
      { sourceRef: bullet?.sourceRef, text: { en: 'Did more' } },
    ]);

    await projectStore.move(db, slug, 'up');
    expect((await slugs()).at(-2)).toBe(slug);

    await projectStore.show(db, slug, false);
    expect(await slugs()).toEqual(before);

    await projectStore.remove(db, slug);
    expect(await projectStore.read(db, slug)).toBeNull();
  });

  it('keeps an employer that still has projects, and hides them with it', async () => {
    const { db } = connection;
    const [employer] = await employerStore.list(db);
    const id = employer?.id ?? '';
    const shown = async () => (await loadSiteContent(db)).projects.length;
    const before = await shown();

    expect(await employerStore.remove(db, id)).toBe(false);
    await employerStore.show(db, id, false);
    expect(await shown()).toBeLessThan(before);
    await employerStore.show(db, id, true);
    expect(await shown()).toBe(before);
  });

  it('replaces the skills of a group with the ones sent', async () => {
    const { db } = connection;
    const id = await skillGroupStore.create(db, {
      label: text('New group'),
      skills: [{ label: text('One') }, { label: text('Two') }],
    });
    await skillGroupStore.save(db, id, {
      label: text('New group'),
      skills: [{ label: text('Two') }],
    });

    const group = await skillGroupStore.read(db, id);
    expect(group?.skills.map(({ label }) => label.en)).toEqual(['Two']);
  });
});
