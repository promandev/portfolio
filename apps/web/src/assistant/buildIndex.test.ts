import type { SiteContent } from '@portfolio/db';
import { describe, expect, it } from 'vitest';
import { buildIndex } from './buildIndex';

const both = (value: string) => ({ es: `${value} (es)`, en: `${value} (en)` });
const period = { start: { year: 2020 }, end: null };

const content = {
  profile: {
    name: 'Ada',
    available: false,
    yearsOfExperience: 3,
    email: 'ada@portfolio.test',
    phone: 'not-to-be-published',
  },
  employers: [{ id: 'a', company: 'A', role: both('Developer'), period, location: both('Madrid') }],
  projects: [
    {
      slug: 'maps',
      client: both('Maps'),
      subtitle: null,
      role: both('Lead'),
      employer: 'A',
      period,
      stack: [{ name: both('React'), layer: 'interface' }],
      bullets: [{ sourceRef: 'a-1', text: both('Built **maps**.') }],
    },
  ],
  skillGroups: [{ label: both('Frontend'), skills: [{ label: both('React') }] }],
  education: [{ title: both('Web'), place: 'School', period }],
  languages: [{ name: both('English'), level: both('C1') }],
} as unknown as SiteContent;

describe('buildIndex', () => {
  it('keeps one language, without the marks of emphasis', () => {
    expect(buildIndex(content, 'en').projects[0]).toEqual({
      slug: 'maps',
      name: 'Maps (en)',
      summary: 'Lead (en)',
      employer: 'A',
      period,
      technologies: ['React (en)'],
      text: 'Built maps. (en)',
    });
  });

  it('takes only what it names, so nothing else of the profile travels with it', () => {
    const published = JSON.stringify(buildIndex(content, 'es'));

    expect(published).not.toContain('ada@portfolio.test');
    expect(published).not.toContain('not-to-be-published');
  });
});
