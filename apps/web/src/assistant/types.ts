import type { Period } from '@portfolio/db/types';

// Everything the assistant can talk about, in one language. It is published as it is, so it only
// holds what the public pages already show.
export type AssistantIndex = {
  available: boolean;
  years: number;
  employers: { id: string; company: string; role: string; period: Period }[];
  projects: {
    slug: string;
    name: string;
    summary: string | null;
    employer: string | null;
    period: Period;
    technologies: string[];
    text: string;
  }[];
  skillGroups: { label: string; skills: string[] }[];
  education: { title: string; place: string; period: Period }[];
  languages: { name: string; level: string }[];
};

export type IndexedProject = AssistantIndex['projects'][number];

export type Reply =
  | { kind: 'help' }
  | { kind: 'contact' }
  | { kind: 'availability'; available: boolean }
  | { kind: 'stack'; groups: AssistantIndex['skillGroups'] }
  | { kind: 'experience'; years: number; employers: AssistantIndex['employers'] }
  | { kind: 'projects'; projects: IndexedProject[] }
  | { kind: 'project'; project: IndexedProject }
  | { kind: 'technology'; names: string[]; projects: IndexedProject[]; groups: string[] }
  | { kind: 'education'; studies: AssistantIndex['education'] }
  | { kind: 'languages'; languages: AssistantIndex['languages'] }
  | { kind: 'search'; query: string; projects: IndexedProject[] }
  | { kind: 'none'; query: string };

// What the widget needs from whatever answers it.
export type Assistant = { ask: (question: string) => Reply };
