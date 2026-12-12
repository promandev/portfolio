import type { SiteContent } from '@portfolio/db';
import type { Locale } from '@portfolio/i18n';
import { withoutEmphasis } from '@/content/emphasis';
import type { AssistantIndex } from './types';

export const buildIndex = (content: SiteContent, locale: Locale): AssistantIndex => ({
  available: content.profile.available,
  years: content.profile.yearsOfExperience,
  employers: content.employers.map(({ id, company, role, period }) => ({
    id,
    company,
    role: role[locale],
    period,
  })),
  projects: content.projects.map((project) => ({
    slug: project.slug,
    name: project.client[locale],
    summary: project.subtitle?.[locale] ?? project.role?.[locale] ?? null,
    employer: project.employer,
    period: project.period,
    technologies: project.stack.map(({ name }) => name[locale]),
    text: project.bullets.map(({ text }) => withoutEmphasis(text[locale])).join(' '),
  })),
  skillGroups: content.skillGroups.map((group) => ({
    label: group.label[locale],
    skills: group.skills.map(({ label }) => label[locale]),
  })),
  education: content.education.map(({ title, place, period }) => ({
    title: title[locale],
    place,
    period,
  })),
  languages: content.languages.map(({ name, level }) => ({
    name: name[locale],
    level: level[locale],
  })),
});
