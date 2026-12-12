import { stackLayers } from '@portfolio/db/types';
import type { messages } from '@portfolio/i18n';
import type { SectionKey } from './sections';

// Every field has a label in the catalogs.
type Label = keyof (typeof messages)['es']['Cms']['fields'];

export type Choice = { value: string; label: string };

export type Field =
  | {
      kind: 'text' | 'url' | 'number' | 'checkbox' | 'localized' | 'localizedArea' | 'period';
      name: Label;
    }
  | { kind: 'hidden'; name: string }
  // Fixed options are translated by the panel; employers come from the database.
  | { kind: 'select'; name: Label; options: 'employers' | 'variants' | 'layers' }
  | { kind: 'list'; name: Label; fields: Field[]; empty: Record<string, unknown> };

const pair = () => ({ es: '', en: '' });
const span = () => ({ start: '', end: '' });

type Form = { fields: Field[]; empty: () => Record<string, unknown> };

// How each kind of content is written: the fields in order and what a new one starts with.
export const forms: Record<SectionKey, Form> = {
  profile: {
    fields: [
      { kind: 'text', name: 'name' },
      { kind: 'localized', name: 'location' },
      { kind: 'url', name: 'linkedinUrl' },
      { kind: 'url', name: 'githubUrl' },
      { kind: 'number', name: 'yearsOfExperience' },
      { kind: 'checkbox', name: 'available' },
      { kind: 'select', name: 'activeVariant', options: 'variants' },
      { kind: 'localized', name: 'previousExperienceLabel' },
      { kind: 'localizedArea', name: 'previousExperienceText' },
    ],
    empty: () => ({}),
  },
  headlines: {
    fields: [
      { kind: 'localized', name: 'headline' },
      { kind: 'localizedArea', name: 'summary' },
    ],
    empty: () => ({}),
  },
  employers: {
    fields: [
      { kind: 'text', name: 'company' },
      { kind: 'localized', name: 'role' },
      { kind: 'period', name: 'period' },
      { kind: 'localized', name: 'location' },
      { kind: 'localizedArea', name: 'note' },
    ],
    empty: () => ({ company: '', role: pair(), period: span(), location: pair(), note: pair() }),
  },
  projects: {
    fields: [
      { kind: 'localized', name: 'client' },
      { kind: 'select', name: 'employerId', options: 'employers' },
      { kind: 'localized', name: 'role' },
      { kind: 'localized', name: 'subtitle' },
      { kind: 'period', name: 'period' },
      { kind: 'url', name: 'demoUrl' },
      { kind: 'url', name: 'repositoryUrl' },
      {
        kind: 'list',
        name: 'bullets',
        fields: [
          { kind: 'hidden', name: 'sourceRef' },
          { kind: 'localizedArea', name: 'text' },
          { kind: 'text', name: 'tags' },
        ],
        empty: { sourceRef: '', text: pair(), tags: '' },
      },
      {
        kind: 'list',
        name: 'stack',
        fields: [
          { kind: 'localized', name: 'name' },
          { kind: 'select', name: 'layer', options: 'layers' },
        ],
        empty: { name: pair(), layer: stackLayers[0] },
      },
    ],
    empty: () => ({
      client: pair(),
      employerId: '',
      role: pair(),
      subtitle: pair(),
      period: span(),
      demoUrl: '',
      repositoryUrl: '',
      bullets: [],
      stack: [],
    }),
  },
  skills: {
    fields: [
      { kind: 'localized', name: 'label' },
      {
        kind: 'list',
        name: 'skills',
        fields: [{ kind: 'localized', name: 'label' }],
        empty: { label: pair() },
      },
    ],
    empty: () => ({ label: pair(), skills: [] }),
  },
  education: {
    fields: [
      { kind: 'localized', name: 'title' },
      { kind: 'text', name: 'place' },
      { kind: 'period', name: 'period' },
    ],
    empty: () => ({ title: pair(), place: '', period: span() }),
  },
  languages: {
    fields: [
      { kind: 'localized', name: 'name' },
      { kind: 'localized', name: 'level' },
    ],
    empty: () => ({ name: pair(), level: pair() }),
  },
};
