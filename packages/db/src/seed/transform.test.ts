import { describe, expect, it } from 'vitest';
import source from '../../../../perfil-publico.json';
import { parsePeriod } from './period';
import { profileSchema } from './profile';
import { toContentRows } from './transform';

const rows = toContentRows(profileSchema.parse(source));

const sourceBullets = source.experience
  .flatMap((employer) => employer.projects)
  .flatMap((project) => project.bullets)
  .concat(source.personalProject.bullets);

// Every text of the profile, to prove that no published sentence is made up.
const textsOfProfile = new Set<string>();
const collect = (value: unknown) => {
  if (typeof value === 'string') textsOfProfile.add(value);
  else if (value && typeof value === 'object') Object.values(value).forEach(collect);
};
collect(source);

describe('toContentRows', () => {
  it('publishes every bullet once, traceable to its id and with its own words', () => {
    expect(rows.projectBullets.map(({ sourceRef }) => sourceRef)).toEqual(
      sourceBullets.map(({ id }) => id),
    );
    expect(rows.projectBullets.map(({ text }) => text)).toEqual(
      sourceBullets.map(({ text, text_es: es }) => ({ en: text, es })),
    );
  });

  it('writes no sentence that the profile does not contain', () => {
    const written = [
      ...rows.headlineVariants.flatMap(({ headline, summary }) => [headline, summary]),
      ...rows.employers.flatMap(({ role, location, note }) => [role, location, note]),
      ...rows.projects.flatMap(({ client, role, subtitle }) => [client, role, subtitle]),
      ...rows.skillGroups.map(({ label }) => label),
      ...rows.skills.map(({ label }) => label),
      ...rows.education.map(({ title }) => title),
      ...rows.languages.flatMap(({ name, level }) => [name, level]),
      rows.profile.previousExperienceText,
    ].flatMap((value) => (value ? [value.es, value.en].filter(Boolean) : []));

    expect(written.filter((value) => !textsOfProfile.has(value))).toEqual([]);
  });

  it('orders the sectors as the profile does, with the personal project last', () => {
    expect(rows.projects.map(({ slug }) => slug)).toEqual([
      'colliers',
      'almirall',
      'southeurope',
      'trasmed',
      'aliseda',
      'axpo',
      'inday',
      'contigosenior',
      'studyon',
      'annefrank',
      'avyra',
    ]);
  });

  it('falls back to English where there is no Spanish', () => {
    const hiberus = rows.employers.find(({ id }) => id === 'hiberus');

    expect(hiberus?.role).toEqual({
      en: 'Senior Full Stack Engineer',
      es: 'Senior Full Stack Engineer',
    });
    expect(rows.profile.yearsOfExperience).toBe(8);
  });

  it('only names technologies that the bullets mention', () => {
    const colliers = rows.projects.find(({ slug }) => slug === 'colliers');
    const names = colliers?.stack.map(({ name }) => name.en);

    expect(names).toEqual(expect.arrayContaining(['Mapbox GL', 'Koa', 'BullMQ', 'Playwright']));
    expect(names).not.toContain('Docker');
  });
});

describe('parsePeriod', () => {
  it('reads months, whole years and running periods', () => {
    expect(parsePeriod('Aug 2024 -- Present')).toEqual({
      start: { year: 2024, month: 8 },
      end: null,
    });
    expect(parsePeriod('2025 -- 2026')).toEqual({ start: { year: 2025 }, end: { year: 2026 } });
    expect(parsePeriod('2019')).toEqual({ start: { year: 2019 }, end: { year: 2019 } });
  });

  it('refuses what it does not understand', () => {
    expect(() => parsePeriod('Summer 2019')).toThrow('Unknown date');
    expect(() => parsePeriod('Foo 2019')).toThrow('Unknown date');
  });
});
