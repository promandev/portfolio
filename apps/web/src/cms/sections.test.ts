import { describe, expect, it } from 'vitest';
import { forms } from './fields';
import { schemas, sectionKeys } from './sections';
import { fromPeriod } from './values';

const pair = (value: string) => ({ es: `${value} es`, en: value });
const empty = { es: '', en: '' };

const project = {
  client: pair('Client'),
  employerId: '',
  role: empty,
  subtitle: empty,
  period: { start: '2024-08', end: '' },
  demoUrl: '',
  repositoryUrl: 'https://example.com/repo',
  bullets: [{ sourceRef: '', text: pair('Did'), tags: ' react , api,, ' }],
  stack: [],
};

const messages = (input: unknown) =>
  schemas.projects
    .safeParse(input)
    .error?.issues.map(({ path, message }) => `${path.join('.')}: ${message}`) ?? [];

describe('the forms of the panel', () => {
  it('turn what was typed into what is stored', () => {
    expect(schemas.projects.parse(project)).toEqual({
      client: pair('Client'),
      employerId: null,
      role: null,
      subtitle: null,
      period: { start: { year: 2024, month: 8 }, end: null },
      demoUrl: null,
      repositoryUrl: 'https://example.com/repo',
      bullets: [{ sourceRef: null, text: pair('Did'), tags: ['react', 'api'] }],
      stack: [],
    });
  });

  it('ask for both languages, or for neither when the text is optional', () => {
    expect(messages({ ...project, client: { es: '  ', en: 'Client' } })).toEqual([
      'client.es: required',
    ]);
    expect(messages({ ...project, role: { es: '', en: 'Lead' } })).toEqual(['role.es: required']);
  });

  it('let the earlier experience be emptied, but not show without a title', () => {
    const profile = {
      name: 'Ada',
      location: pair('Madrid'),
      linkedinUrl: 'https://example.com/in',
      githubUrl: 'https://example.com/git',
      yearsOfExperience: '5',
      available: true,
      activeVariant: 'default',
      previousExperienceLabel: empty,
      previousExperienceText: empty,
    };
    const issues = (input: unknown) =>
      schemas.profile.safeParse(input).error?.issues.map(({ path }) => path.join('.')) ?? [];

    expect(issues(profile)).toEqual([]);
    expect(issues({ ...profile, previousExperienceText: pair('Before') })).toEqual([
      'previousExperienceLabel.es',
      'previousExperienceLabel.en',
    ]);
  });

  it('only accept links to web pages', () => {
    for (const address of ['javascript:alert(1)', 'data:text/html,x', 'example.com']) {
      expect(messages({ ...project, demoUrl: address })).toEqual(['demoUrl: url']);
    }
  });

  it('check the period and its order', () => {
    expect(messages({ ...project, period: { start: '24', end: '' } })).toEqual([
      'period.start: period',
    ]);
    expect(messages({ ...project, period: { start: '2024', end: '2023-01' } })).toEqual([
      'period.end: periodOrder',
    ]);
    expect(fromPeriod({ start: { year: 2019 }, end: { year: 2021, month: 4 } })).toEqual({
      start: '2019',
      end: '2021-04',
    });
  });

  it('keep what looks like markup as text and drop control characters', () => {
    const name = '<script>alert(1)</script>\u0007';

    expect(schemas.languages.parse({ name: pair(name), level: pair('B2') }).name.en).toBe(
      '<script>alert(1)</script>',
    );
  });

  it('start every new entry with fields that are still to be filled in', () => {
    for (const key of sectionKeys.filter((key) => !['profile', 'headlines'].includes(key))) {
      expect(schemas[key].safeParse(forms[key].empty()).success).toBe(false);
    }
  });
});
