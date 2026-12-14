import { z } from 'zod';

// Only the fields listed here are published: anything else in the file is dropped.
const text = z.string().min(1);

const bullet = z.object({ id: text, text, text_es: text.optional(), tags: z.array(text) });

const project = z.object({
  id: text,
  client: text,
  client_es: text.optional(),
  role: z.string(),
  role_es: text.optional(),
  years: text,
  bullets: z.array(bullet).min(1),
});

const employer = z.object({
  id: text,
  company: text,
  role: text,
  role_es: text.optional(),
  dates: text,
  location: text,
  location_es: text.optional(),
  projects: z.array(project),
  crossProjectNote: bullet.optional(),
});

const variants = z.object({ default: text, fullstack: text, leadership: text, ic: text });

export const profileSchema = z.object({
  meta: z.object({
    name: text,
    location: text,
    location_es: text.optional(),
    linkedin: z.url(),
    github: z.url(),
  }),
  headlineVariants: variants,
  headlineVariants_es: variants.partial(),
  summaryVariants: variants,
  summaryVariants_es: variants.partial(),
  experience: z.array(employer).min(1),
  personalProject: z.object({
    name: text,
    subtitle: text,
    subtitle_es: text.optional(),
    dates: text,
    bullets: z.array(bullet).min(1),
  }),
  skillGroups: z.array(
    z.object({
      id: text,
      label: text,
      label_es: text.optional(),
      items: z.array(text).min(1),
      itemLabels_es: z.record(text, text).optional(),
    }),
  ),
  education: z.array(
    z.object({ id: text, title: text, title_es: text.optional(), place: text, dates: text }),
  ),
  languages: z.array(
    z.object({
      name: text,
      name_es: text.optional(),
      level: text,
      level_es: text.optional(),
    }),
  ),
  // Without it the site leaves the whole block out.
  previousExperience: z
    .object({
      label: text,
      label_es: text.optional(),
      text,
      text_es: text.optional(),
    })
    .optional(),
});

export type Profile = z.infer<typeof profileSchema>;
