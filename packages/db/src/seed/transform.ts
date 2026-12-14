import type {
  education,
  employers,
  headlineVariants,
  profile,
  projectBullets,
  projects,
  skillGroups,
  skills,
  spokenLanguages,
} from '../schema';
import type { LocalizedText } from '../types';
import { parsePeriod } from './period';
import type { Profile } from './profile';
import { detectStack } from './stack';

export type ContentRows = {
  profile: typeof profile.$inferInsert;
  headlineVariants: (typeof headlineVariants.$inferInsert)[];
  employers: (typeof employers.$inferInsert)[];
  projects: (typeof projects.$inferInsert)[];
  projectBullets: (typeof projectBullets.$inferInsert)[];
  skillGroups: (typeof skillGroups.$inferInsert)[];
  skills: Omit<typeof skills.$inferInsert, 'id'>[];
  education: (typeof education.$inferInsert)[];
  languages: (typeof spokenLanguages.$inferInsert)[];
};

// Spanish falls back to English when the profile has no translation.
const localized = (en: string, es?: string): LocalizedText => ({ en, es: es ?? en });

const variantKeys = ['default', 'fullstack', 'leadership', 'ic'] as const;

const yearsClaimedIn = (summary: string) => {
  const years = /(\d+) years/.exec(summary)?.[1];
  if (!years) throw new Error('The default summary does not state the years of experience.');
  return Number(years);
};

const toProfile = (source: Profile): ContentRows['profile'] => ({
  id: 1,
  name: source.meta.name,
  location: localized(source.meta.location, source.meta.location_es),
  linkedinUrl: source.meta.linkedin,
  githubUrl: source.meta.github,
  available: true,
  activeVariant: 'default',
  yearsOfExperience: yearsClaimedIn(source.summaryVariants.default),
  previousExperienceLabel: localized(
    source.previousExperience?.label ?? '',
    source.previousExperience?.label_es,
  ),
  previousExperienceText: localized(
    source.previousExperience?.text ?? '',
    source.previousExperience?.text_es,
  ),
});

type SourceProject = Omit<typeof projects.$inferInsert, 'stack' | 'position'> & {
  bullets: Profile['personalProject']['bullets'];
};

// Employer projects in the order of the profile, with the personal one at the end.
const sourceProjects = (source: Profile): SourceProject[] => {
  const fromEmployers = source.experience.flatMap((employer) =>
    employer.projects.map((project) => ({
      slug: project.id,
      employerId: employer.id,
      client: localized(project.client, project.client_es),
      role: project.role ? localized(project.role, project.role_es) : null,
      subtitle: null,
      period: parsePeriod(project.years),
      bullets: project.bullets,
    })),
  );
  const { name, subtitle, subtitle_es: subtitleEs, dates, bullets } = source.personalProject;

  return [
    ...fromEmployers,
    {
      slug: name.toLowerCase(),
      employerId: null,
      client: localized(name),
      role: null,
      subtitle: localized(subtitle, subtitleEs),
      period: parsePeriod(dates),
      bullets,
    },
  ];
};

export const toContentRows = (source: Profile): ContentRows => {
  const sectors = sourceProjects(source);

  return {
    profile: toProfile(source),
    headlineVariants: variantKeys.map((key) => ({
      key,
      headline: localized(source.headlineVariants[key], source.headlineVariants_es[key]),
      summary: localized(source.summaryVariants[key], source.summaryVariants_es[key]),
    })),
    employers: source.experience.map((employer, position) => ({
      id: employer.id,
      company: employer.company,
      role: localized(employer.role, employer.role_es),
      period: parsePeriod(employer.dates),
      location: localized(employer.location, employer.location_es),
      note: employer.crossProjectNote
        ? localized(employer.crossProjectNote.text, employer.crossProjectNote.text_es)
        : null,
      noteSourceRef: employer.crossProjectNote?.id ?? null,
      position,
    })),
    projects: sectors.map(({ bullets, ...project }, position) => ({
      ...project,
      stack: detectStack(bullets),
      position,
    })),
    projectBullets: sectors.flatMap(({ slug, bullets }) =>
      bullets.map((bullet, position) => ({
        sourceRef: bullet.id,
        projectSlug: slug,
        text: localized(bullet.text, bullet.text_es),
        tags: bullet.tags,
        position,
      })),
    ),
    skillGroups: source.skillGroups.map((group, position) => ({
      id: group.id,
      label: localized(group.label, group.label_es),
      position,
    })),
    skills: source.skillGroups.flatMap((group) =>
      group.items.map((item, position) => ({
        groupId: group.id,
        label: localized(item, group.itemLabels_es?.[item]),
        position,
      })),
    ),
    education: source.education.map((study, position) => ({
      id: study.id,
      title: localized(study.title, study.title_es),
      place: study.place,
      period: parsePeriod(study.dates),
      position,
    })),
    languages: source.languages.map((language, position) => ({
      id: language.name.toLowerCase(),
      name: localized(language.name, language.name_es),
      level: localized(language.level, language.level_es),
      position,
    })),
  };
};
