import { stackLayers } from '@portfolio/db/types';
import { z } from 'zod';
import {
  localized,
  optionalLocalized,
  optionalUrl,
  period,
  tags,
  text,
  url,
  wholeNumber,
} from './values';

export const variantKeys = ['default', 'fullstack', 'leadership', 'ic'] as const;

// One schema per kind of content, shared by the form and the server.
export const schemas = {
  profile: z.object({
    name: text(),
    location: localized(),
    linkedinUrl: url,
    githubUrl: url,
    yearsOfExperience: wholeNumber(80),
    available: z.boolean(),
    activeVariant: z.enum(variantKeys),
    previousExperienceLabel: localized(),
    previousExperienceText: localized(2000),
  }),
  headlines: z.object({ headline: localized(300), summary: localized(2000) }),
  employers: z.object({
    company: text(),
    role: localized(),
    period,
    location: localized(),
    note: optionalLocalized(2000),
  }),
  projects: z.object({
    client: localized(),
    // Empty for a personal project.
    employerId: z
      .string()
      .max(100)
      .transform((value) => value || null),
    role: optionalLocalized(),
    subtitle: optionalLocalized(300),
    period,
    demoUrl: optionalUrl,
    repositoryUrl: optionalUrl,
    bullets: z
      .array(
        z.object({
          sourceRef: z
            .string()
            .max(100)
            .transform((value) => value || null),
          text: localized(2000),
          tags,
        }),
      )
      .max(30),
    stack: z.array(z.object({ name: localized(100), layer: z.enum(stackLayers) })).max(60),
  }),
  skills: z.object({
    label: localized(),
    skills: z.array(z.object({ label: localized() })).max(80),
  }),
  education: z.object({ title: localized(300), place: text(), period }),
  languages: z.object({ name: localized(), level: localized() }),
};

export type SectionKey = keyof typeof schemas;

export const sectionKeys = Object.keys(schemas) as SectionKey[];

export const isSectionKey = (value: string): value is SectionKey =>
  (sectionKeys as string[]).includes(value);

// What each kind of content allows. The profile is one and the headline variants are fixed.
export const abilities: Record<SectionKey, { many: boolean; arrange: boolean }> = {
  profile: { many: false, arrange: false },
  headlines: { many: false, arrange: false },
  employers: { many: true, arrange: true },
  projects: { many: true, arrange: true },
  skills: { many: true, arrange: true },
  education: { many: true, arrange: true },
  languages: { many: true, arrange: true },
};
