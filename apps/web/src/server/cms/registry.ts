import 'server-only';
import {
  educationStore,
  employerStore,
  headlineStore,
  languageStore,
  profileStore,
  projectStore,
  skillGroupStore,
  type Database,
  type Direction,
  type Listed,
} from '@portfolio/db';
import type { z } from 'zod';
import { schemas, type SectionKey } from '@/cms/sections';
import { fromPeriod } from '@/cms/values';

export type FormValues = Record<string, unknown>;

export type Entry = {
  list: (db: Database) => Promise<Listed[]>;
  // The values of the form, or null when there is no such entry.
  read: (db: Database, id: string) => Promise<FormValues | null>;
  // Checks what was sent and stores it. A null id creates the entry.
  save: (db: Database, id: string | null, input: unknown) => Promise<string>;
  remove?: (db: Database, id: string) => Promise<boolean>;
  move?: (db: Database, id: string, direction: Direction) => Promise<unknown>;
  show?: (db: Database, id: string, visible: boolean) => Promise<unknown>;
};

const pair = (value: { es: string; en: string } | null) => value ?? { es: '', en: '' };

export class MissingEntry extends Error {}

type Stored<Data> = {
  create?: (db: Database, data: Data) => Promise<string>;
  save: (db: Database, id: string, data: Data) => Promise<unknown>;
};

const saving =
  <Data>(schema: z.ZodType<Data>, store: Stored<Data>) =>
  async (db: Database, id: string | null, input: unknown) => {
    const data = schema.parse(input);
    if (id !== null) {
      await store.save(db, id, data);
      return id;
    }
    if (!store.create) throw new MissingEntry();
    return store.create(db, data);
  };

export const registry: Record<SectionKey, Entry> = {
  profile: {
    list: () => Promise.resolve([]),
    read: async (db) => {
      const row = await profileStore.read(db);
      return row && { ...row, yearsOfExperience: String(row.yearsOfExperience) };
    },
    // There is one profile: saving it is never a creation.
    save: async (db, _id, input) => {
      await profileStore.save(db, schemas.profile.parse(input));
      return '1';
    },
  },
  headlines: {
    list: headlineStore.list,
    read: headlineStore.read,
    save: saving(schemas.headlines, headlineStore),
  },
  employers: {
    ...employerStore,
    read: async (db, id) => {
      const row = await employerStore.read(db, id);
      return row && { ...row, period: fromPeriod(row.period), note: pair(row.note) };
    },
    save: saving(schemas.employers, employerStore),
  },
  projects: {
    ...projectStore,
    read: async (db, id) => {
      const row = await projectStore.read(db, id);
      return (
        row && {
          ...row,
          employerId: row.employerId ?? '',
          role: pair(row.role),
          subtitle: pair(row.subtitle),
          period: fromPeriod(row.period),
          demoUrl: row.demoUrl ?? '',
          repositoryUrl: row.repositoryUrl ?? '',
          bullets: row.bullets.map(({ sourceRef, text, tags }) => ({
            sourceRef,
            text,
            tags: tags.join(', '),
          })),
        }
      );
    },
    save: saving(schemas.projects, projectStore),
  },
  skills: {
    ...skillGroupStore,
    read: async (db, id) => {
      const row = await skillGroupStore.read(db, id);
      return row && { label: row.label, skills: row.skills.map(({ label }) => ({ label })) };
    },
    save: saving(schemas.skills, skillGroupStore),
  },
  education: {
    ...educationStore,
    read: async (db, id) => {
      const row = await educationStore.read(db, id);
      return row && { ...row, period: fromPeriod(row.period) };
    },
    save: saving(schemas.education, educationStore),
  },
  languages: {
    ...languageStore,
    read: languageStore.read,
    save: saving(schemas.languages, languageStore),
  },
};
