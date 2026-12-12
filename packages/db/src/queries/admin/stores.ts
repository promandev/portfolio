import { randomUUID } from 'node:crypto';
import { asc, eq, inArray, notInArray, and } from 'drizzle-orm';
import type { Database } from '../../client';
import {
  education,
  employers,
  headlineVariants,
  profile,
  projectBullets,
  projects,
  skillGroups,
  skills,
  spokenLanguages,
} from '../../schema';
import type { LocalizedText } from '../../types';
import { freeSlug, moved, type Direction } from './ordering';

type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];

export type Listed = { id: string; title: string; titleEs: string; visible: boolean };

const listed = (id: string, title: LocalizedText | string, visible = true): Listed =>
  typeof title === 'string'
    ? { id, title, titleEs: title, visible }
    : { id, title: title.en, titleEs: title.es, visible };

export type ProfileData = Omit<typeof profile.$inferInsert, 'id'>;
export type HeadlineData = Pick<typeof headlineVariants.$inferInsert, 'headline' | 'summary'>;
export type EmployerData = Omit<
  typeof employers.$inferInsert,
  'id' | 'position' | 'visible' | 'noteSourceRef'
>;
export type ProjectData = Omit<typeof projects.$inferInsert, 'slug' | 'position' | 'visible'> & {
  bullets: { sourceRef: string | null; text: LocalizedText; tags: string[] }[];
};
export type SkillGroupData = { label: LocalizedText; skills: { label: LocalizedText }[] };
export type EducationData = Omit<typeof education.$inferInsert, 'id' | 'position' | 'visible'>;
export type LanguageData = Omit<typeof spokenLanguages.$inferInsert, 'id' | 'position' | 'visible'>;

// What every list of entries with an order and a visibility has in common.
type OrderedTable =
  typeof employers | typeof skillGroups | typeof education | typeof spokenLanguages;

const orderedIds = async (tx: Transaction, table: OrderedTable) => {
  const rows = await tx.select({ id: table.id }).from(table).orderBy(asc(table.position));
  return rows.map(({ id }) => id);
};

const nextPosition = (ids: string[]) => ids.length;

const ordering = (table: OrderedTable) => ({
  move: (db: Database, id: string, direction: Direction) =>
    db.transaction(async (tx) => {
      const ids = moved(await orderedIds(tx, table), id, direction);
      for (const [position, entry] of ids.entries()) {
        await tx.update(table).set({ position }).where(eq(table.id, entry));
      }
    }),
  show: async (db: Database, id: string, visible: boolean) => {
    await db.update(table).set({ visible }).where(eq(table.id, id));
  },
});

export const profileStore = {
  read: async (db: Database) => (await db.select().from(profile).limit(1))[0] ?? null,
  save: async (db: Database, data: ProfileData) => {
    await db.update(profile).set(data).where(eq(profile.id, 1));
  },
};

export const headlineStore = {
  list: async (db: Database) => {
    const rows = await db.select().from(headlineVariants).orderBy(asc(headlineVariants.key));
    return rows.map(({ key, headline }) => listed(key, headline));
  },
  read: async (db: Database, key: string) =>
    (await db.select().from(headlineVariants).where(eq(headlineVariants.key, key)))[0] ?? null,
  save: async (db: Database, key: string, data: HeadlineData) => {
    await db.update(headlineVariants).set(data).where(eq(headlineVariants.key, key));
  },
};

export const employerStore = {
  ...ordering(employers),
  list: async (db: Database) => {
    const rows = await db.select().from(employers).orderBy(asc(employers.position));
    return rows.map(({ id, company, visible }) => listed(id, company, visible));
  },
  read: async (db: Database, id: string) =>
    (await db.select().from(employers).where(eq(employers.id, id)))[0] ?? null,
  create: (db: Database, data: EmployerData) =>
    db.transaction(async (tx) => {
      const ids = await orderedIds(tx, employers);
      const id = freeSlug(data.company, ids);
      await tx.insert(employers).values({ ...data, id, position: nextPosition(ids) });
      return id;
    }),
  save: async (db: Database, id: string, data: EmployerData) => {
    await db.update(employers).set(data).where(eq(employers.id, id));
  },
  // Deleting an employer would take its projects with it: they have to go first.
  remove: (db: Database, id: string) =>
    db.transaction(async (tx) => {
      if ((await tx.$count(projects, eq(projects.employerId, id))) > 0) return false;
      await tx.delete(employers).where(eq(employers.id, id));
      return true;
    }),
};

const projectSlugs = async (tx: Transaction) => {
  const rows = await tx
    .select({ id: projects.slug })
    .from(projects)
    .orderBy(asc(projects.position));
  return rows.map(({ id }) => id);
};

const saveBullets = async (tx: Transaction, slug: string, bullets: ProjectData['bullets']) => {
  // A new sentence gets a reference of its own; the ones from the profile keep theirs.
  const rows = bullets.map(({ sourceRef, text, tags }, position) => ({
    sourceRef: sourceRef ?? `cms-${randomUUID()}`,
    projectSlug: slug,
    text,
    tags,
    position,
  }));
  const kept = rows.map(({ sourceRef }) => sourceRef);
  const gone =
    kept.length > 0
      ? and(eq(projectBullets.projectSlug, slug), notInArray(projectBullets.sourceRef, kept))
      : eq(projectBullets.projectSlug, slug);
  await tx.delete(projectBullets).where(gone);

  const existing =
    kept.length > 0
      ? await tx
          .select({ sourceRef: projectBullets.sourceRef, slug: projectBullets.projectSlug })
          .from(projectBullets)
          .where(inArray(projectBullets.sourceRef, kept))
      : [];
  for (const row of rows) {
    const found = existing.find(({ sourceRef }) => sourceRef === row.sourceRef);
    if (!found) await tx.insert(projectBullets).values(row);
    else if (found.slug === slug) {
      await tx.update(projectBullets).set(row).where(eq(projectBullets.sourceRef, row.sourceRef));
    }
  }
};

export const projectStore = {
  list: async (db: Database) => {
    const rows = await db.select().from(projects).orderBy(asc(projects.position));
    return rows.map(({ slug, client, visible }) => listed(slug, client, visible));
  },
  read: async (db: Database, slug: string) => {
    const [project] = await db.select().from(projects).where(eq(projects.slug, slug));
    if (!project) return null;

    const bullets = await db
      .select()
      .from(projectBullets)
      .where(eq(projectBullets.projectSlug, slug))
      .orderBy(asc(projectBullets.position));
    return { ...project, bullets };
  },
  create: (db: Database, { bullets, ...data }: ProjectData) =>
    db.transaction(async (tx) => {
      const taken = await projectSlugs(tx);
      const slug = freeSlug(data.client.en, taken);
      await tx.insert(projects).values({ ...data, slug, position: nextPosition(taken) });
      await saveBullets(tx, slug, bullets);
      return slug;
    }),
  save: (db: Database, slug: string, { bullets, ...data }: ProjectData) =>
    db.transaction(async (tx) => {
      await tx.update(projects).set(data).where(eq(projects.slug, slug));
      await saveBullets(tx, slug, bullets);
    }),
  remove: async (db: Database, slug: string) => {
    await db.delete(projects).where(eq(projects.slug, slug));
    return true;
  },
  move: (db: Database, slug: string, direction: Direction) =>
    db.transaction(async (tx) => {
      const slugs = moved(await projectSlugs(tx), slug, direction);
      for (const [position, entry] of slugs.entries()) {
        await tx.update(projects).set({ position }).where(eq(projects.slug, entry));
      }
    }),
  show: async (db: Database, slug: string, visible: boolean) => {
    await db.update(projects).set({ visible }).where(eq(projects.slug, slug));
  },
};

const saveSkills = async (tx: Transaction, groupId: string, items: SkillGroupData['skills']) => {
  await tx.delete(skills).where(eq(skills.groupId, groupId));
  if (items.length > 0) {
    await tx
      .insert(skills)
      .values(items.map(({ label }, position) => ({ groupId, label, position })));
  }
};

export const skillGroupStore = {
  ...ordering(skillGroups),
  list: async (db: Database) => {
    const rows = await db.select().from(skillGroups).orderBy(asc(skillGroups.position));
    return rows.map(({ id, label, visible }) => listed(id, label, visible));
  },
  read: async (db: Database, id: string) => {
    const [group] = await db.select().from(skillGroups).where(eq(skillGroups.id, id));
    if (!group) return null;

    const items = await db
      .select()
      .from(skills)
      .where(eq(skills.groupId, id))
      .orderBy(asc(skills.position));
    return { ...group, skills: items };
  },
  create: (db: Database, data: SkillGroupData) =>
    db.transaction(async (tx) => {
      const ids = await orderedIds(tx, skillGroups);
      const id = freeSlug(data.label.en, ids);
      await tx.insert(skillGroups).values({ id, label: data.label, position: nextPosition(ids) });
      await saveSkills(tx, id, data.skills);
      return id;
    }),
  save: (db: Database, id: string, data: SkillGroupData) =>
    db.transaction(async (tx) => {
      await tx.update(skillGroups).set({ label: data.label }).where(eq(skillGroups.id, id));
      await saveSkills(tx, id, data.skills);
    }),
  remove: async (db: Database, id: string) => {
    await db.delete(skillGroups).where(eq(skillGroups.id, id));
    return true;
  },
};

export const educationStore = {
  ...ordering(education),
  list: async (db: Database) => {
    const rows = await db.select().from(education).orderBy(asc(education.position));
    return rows.map(({ id, title, visible }) => listed(id, title, visible));
  },
  read: async (db: Database, id: string) =>
    (await db.select().from(education).where(eq(education.id, id)))[0] ?? null,
  create: (db: Database, data: EducationData) =>
    db.transaction(async (tx) => {
      const ids = await orderedIds(tx, education);
      const id = freeSlug(data.title.en, ids);
      await tx.insert(education).values({ ...data, id, position: nextPosition(ids) });
      return id;
    }),
  save: async (db: Database, id: string, data: EducationData) => {
    await db.update(education).set(data).where(eq(education.id, id));
  },
  remove: async (db: Database, id: string) => {
    await db.delete(education).where(eq(education.id, id));
    return true;
  },
};

export const languageStore = {
  ...ordering(spokenLanguages),
  list: async (db: Database) => {
    const rows = await db.select().from(spokenLanguages).orderBy(asc(spokenLanguages.position));
    return rows.map(({ id, name, visible }) => listed(id, name, visible));
  },
  read: async (db: Database, id: string) =>
    (await db.select().from(spokenLanguages).where(eq(spokenLanguages.id, id)))[0] ?? null,
  create: (db: Database, data: LanguageData) =>
    db.transaction(async (tx) => {
      const ids = await orderedIds(tx, spokenLanguages);
      const id = freeSlug(data.name.en, ids);
      await tx.insert(spokenLanguages).values({ ...data, id, position: nextPosition(ids) });
      return id;
    }),
  save: async (db: Database, id: string, data: LanguageData) => {
    await db.update(spokenLanguages).set(data).where(eq(spokenLanguages.id, id));
  },
  remove: async (db: Database, id: string) => {
    await db.delete(spokenLanguages).where(eq(spokenLanguages.id, id));
    return true;
  },
};
