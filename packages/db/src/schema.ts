import { boolean, integer, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import type { LocalizedText, Period, StackItem } from './types';

const localized = (name: string) => jsonb(name).$type<LocalizedText>();
const period = (name: string) => jsonb(name).$type<Period>();

export const profile = pgTable('profile', {
  id: integer('id').primaryKey().default(1),
  name: text('name').notNull(),
  location: localized('location').notNull(),
  linkedinUrl: text('linkedin_url').notNull(),
  githubUrl: text('github_url').notNull(),
  available: boolean('available').notNull().default(true),
  activeVariant: text('active_variant').notNull(),
  yearsOfExperience: integer('years_of_experience').notNull(),
  previousExperienceLabel: localized('previous_experience_label').notNull(),
  previousExperienceText: localized('previous_experience_text').notNull(),
});

export const headlineVariants = pgTable('headline_variants', {
  key: text('key').primaryKey(),
  headline: localized('headline').notNull(),
  summary: localized('summary').notNull(),
});

export const employers = pgTable('employers', {
  id: text('id').primaryKey(),
  company: text('company').notNull(),
  role: localized('role').notNull(),
  period: period('period').notNull(),
  location: localized('location').notNull(),
  note: localized('note'),
  noteSourceRef: text('note_source_ref'),
  visible: boolean('visible').notNull().default(true),
  position: integer('position').notNull(),
});

export const projects = pgTable('projects', {
  slug: text('slug').primaryKey(),
  // Personal projects have no employer.
  employerId: text('employer_id').references(() => employers.id, { onDelete: 'cascade' }),
  client: localized('client').notNull(),
  role: localized('role'),
  subtitle: localized('subtitle'),
  period: period('period').notNull(),
  stack: jsonb('stack').$type<StackItem[]>().notNull(),
  demoUrl: text('demo_url'),
  repositoryUrl: text('repository_url'),
  visible: boolean('visible').notNull().default(true),
  position: integer('position').notNull(),
});

export const projectBullets = pgTable('project_bullets', {
  // The id of the bullet in perfil-publico.json, so every claim can be traced back.
  sourceRef: text('source_ref').primaryKey(),
  projectSlug: text('project_slug')
    .notNull()
    .references(() => projects.slug, { onDelete: 'cascade' }),
  text: localized('text').notNull(),
  tags: text('tags').array().notNull(),
  position: integer('position').notNull(),
});

export const skillGroups = pgTable('skill_groups', {
  id: text('id').primaryKey(),
  label: localized('label').notNull(),
  visible: boolean('visible').notNull().default(true),
  position: integer('position').notNull(),
});

export const skills = pgTable('skills', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  groupId: text('group_id')
    .notNull()
    .references(() => skillGroups.id, { onDelete: 'cascade' }),
  label: localized('label').notNull(),
  position: integer('position').notNull(),
});

export const education = pgTable('education', {
  id: text('id').primaryKey(),
  title: localized('title').notNull(),
  place: text('place').notNull(),
  period: period('period').notNull(),
  visible: boolean('visible').notNull().default(true),
  position: integer('position').notNull(),
});

export const spokenLanguages = pgTable('languages', {
  id: text('id').primaryKey(),
  name: localized('name').notNull(),
  level: localized('level').notNull(),
  visible: boolean('visible').notNull().default(true),
  position: integer('position').notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  message: text('message').notNull(),
  locale: text('locale').notNull(),
  // A keyed hash, never the address itself.
  ipHash: text('ip_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  readAt: timestamp('read_at', { withTimezone: true }),
});
