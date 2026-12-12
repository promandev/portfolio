import { asc, eq } from 'drizzle-orm';
import type { Database } from '../client';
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
} from '../schema';

// Everything the public site shows, in the order it shows it. What is hidden is left out, and
// hiding an employer hides its projects too.
export const loadSiteContent = async (db: Database) => {
  const [person] = await db.select().from(profile).limit(1);
  if (!person) throw new Error('The database has no content: run the seed first.');

  const [variant] = await db
    .select()
    .from(headlineVariants)
    .where(eq(headlineVariants.key, person.activeVariant));
  if (!variant) throw new Error(`Unknown headline variant: ${person.activeVariant}`);

  const [employerRows, projectRows, bulletRows, groupRows, skillRows, studies, spoken] =
    await Promise.all([
      db
        .select()
        .from(employers)
        .where(eq(employers.visible, true))
        .orderBy(asc(employers.position)),
      db.select().from(projects).where(eq(projects.visible, true)).orderBy(asc(projects.position)),
      db.select().from(projectBullets).orderBy(asc(projectBullets.position)),
      db
        .select()
        .from(skillGroups)
        .where(eq(skillGroups.visible, true))
        .orderBy(asc(skillGroups.position)),
      db.select().from(skills).orderBy(asc(skills.position)),
      db
        .select()
        .from(education)
        .where(eq(education.visible, true))
        .orderBy(asc(education.position)),
      db
        .select()
        .from(spokenLanguages)
        .where(eq(spokenLanguages.visible, true))
        .orderBy(asc(spokenLanguages.position)),
    ]);

  const shown = projectRows.filter(
    ({ employerId }) => employerId === null || employerRows.some(({ id }) => id === employerId),
  );
  const sectors = shown.map((project) => ({
    ...project,
    employer: employerRows.find(({ id }) => id === project.employerId)?.company ?? null,
    bullets: bulletRows.filter(({ projectSlug }) => projectSlug === project.slug),
  }));

  return {
    profile: person,
    headline: variant.headline,
    summary: variant.summary,
    projects: sectors,
    employers: employerRows.map((employer) => ({
      ...employer,
      projects: sectors.filter(({ employerId }) => employerId === employer.id),
    })),
    skillGroups: groupRows.map((group) => ({
      ...group,
      skills: skillRows.filter(({ groupId }) => groupId === group.id),
    })),
    education: studies,
    languages: spoken,
  };
};

export type SiteContent = Awaited<ReturnType<typeof loadSiteContent>>;
export type Sector = SiteContent['projects'][number];
