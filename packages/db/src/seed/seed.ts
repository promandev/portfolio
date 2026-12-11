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
import { profileSchema } from './profile';
import { toContentRows } from './transform';

// Fills an empty database with the profile. Existing content stays as it is, so that edits made in
// the CMS survive; `replace` throws them away. Messages from visitors are never touched.
export const seedContent = async (db: Database, source: unknown, { replace = false } = {}) => {
  const rows = toContentRows(profileSchema.parse(source));

  return db.transaction(async (tx) => {
    if (!replace && (await tx.$count(profile)) > 0) return false;

    for (const table of [
      projectBullets,
      projects,
      employers,
      skills,
      skillGroups,
      education,
      spokenLanguages,
      headlineVariants,
      profile,
    ]) {
      await tx.delete(table);
    }

    await tx.insert(profile).values(rows.profile);
    await tx.insert(headlineVariants).values(rows.headlineVariants);
    await tx.insert(employers).values(rows.employers);
    await tx.insert(projects).values(rows.projects);
    await tx.insert(projectBullets).values(rows.projectBullets);
    await tx.insert(skillGroups).values(rows.skillGroups);
    await tx.insert(skills).values(rows.skills);
    await tx.insert(education).values(rows.education);
    await tx.insert(spokenLanguages).values(rows.languages);
    return true;
  });
};
