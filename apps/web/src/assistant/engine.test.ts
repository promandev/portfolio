import { messages } from '@portfolio/i18n';
import { describe, expect, it } from 'vitest';
import { createAssistant } from './engine';
import type { AssistantIndex, Reply } from './types';

const period = { start: { year: 2024, month: 8 }, end: null };

const project = (slug: string, name: string, technologies: string[], text: string) => ({
  slug,
  name,
  summary: null,
  employer: 'Example Co',
  period,
  technologies,
  text,
});

const index: AssistantIndex = {
  available: true,
  years: 8,
  employers: [{ id: 'example', company: 'Example Co', role: 'Developer', period }],
  projects: [
    project('maps', 'Mapas Uno', ['React', 'Mapbox GL'], 'Mapas interactivos con microfrontends.'),
    project('mobile', 'App Dos', ['React Native'], 'Publicada en las tiendas.'),
    project('server', 'South Example', ['Next.js', 'Node.js'], 'API con caché y TypeScript.'),
  ],
  skillGroups: [
    { label: 'Frontend', skills: ['TypeScript', 'React', 'Next.js (App Router, SSR/ISR)'] },
    { label: 'Calidad', skills: ['accesibilidad', 'Vitest'] },
  ],
  education: [{ title: 'Desarrollo web', place: 'Example School', period }],
  languages: [{ name: 'Inglés', level: 'C1' }],
};

const assistant = createAssistant(index);
const ask = (question: string) => assistant.ask(question);
const slugs = (reply: Reply) => ('projects' in reply ? reply.projects.map(({ slug }) => slug) : []);

describe('the assistant', () => {
  it.each([
    ['stack', 'stack'],
    ['¿Qué tecnologías usas?', 'stack'],
    ['what technologies do you use', 'stack'],
    ['experiencia', 'experience'],
    ['¿Cuántos años llevas?', 'experience'],
    ['work experience', 'experience'],
    ['proyectos', 'projects'],
    ['show me your projects', 'projects'],
    ['¿Cómo puedo contactar?', 'contact'],
    ['what is your phone number', 'contact'],
    ['email', 'contact'],
    ['formación', 'education'],
    ['education', 'education'],
    ['¿Hablas inglés?', 'languages'],
    ['languages', 'languages'],
    ['¿Estás disponible?', 'availability'],
    ['ayuda', 'help'],
    ['?', 'help'],
  ])('reads “%s” as a question about %s', (question, kind) => {
    expect(ask(question).kind).toBe(kind);
  });

  it('understands every quick command in both languages', () => {
    for (const { Assistant } of Object.values(messages)) {
      for (const [kind, label] of Object.entries(Assistant.command)) {
        expect(ask(label).kind).toBe(kind);
      }
    }
  });

  it('says where a technology was used, ahead of the wider topic', () => {
    const reply = ask('¿Qué experiencia tienes con React?');

    expect(reply).toMatchObject({ kind: 'technology', names: ['React'], groups: ['Frontend'] });
    expect(slugs(reply)).toEqual(['maps']);
  });

  it('tells React Native apart from React', () => {
    const reply = ask('react native');

    expect(reply).toMatchObject({ names: ['React Native'] });
    expect(slugs(reply)).toEqual(['mobile']);
  });

  it('takes the short name of a technology, and joins it with its longer form', () => {
    const reply = ask('next');

    expect(reply).toMatchObject({ names: ['Next.js'], groups: ['Frontend'] });
    expect(slugs(reply)).toEqual(['server']);
  });

  it('finds a technology that a project only mentions in its text', () => {
    expect(slugs(ask('typescript'))).toEqual(['server']);
  });

  it('lists the group of a skill that no project names', () => {
    expect(ask('accesibilidad')).toMatchObject({
      kind: 'technology',
      projects: [],
      groups: ['Calidad'],
    });
  });

  it('opens a project by its name, with or without the accents', () => {
    expect(ask('Háblame de mápas uno')).toMatchObject({
      kind: 'project',
      project: { slug: 'maps' },
    });
    expect(ask('south example')).toMatchObject({ kind: 'project', project: { slug: 'server' } });
  });

  it('searches the texts for anything else', () => {
    const reply = ask('microfrontend');

    expect(reply).toMatchObject({ kind: 'search', query: 'microfrontend' });
    expect(slugs(reply)).toEqual(['maps']);
  });

  it('admits what it does not know', () => {
    expect(ask('¿Sabes cocinar paella?')).toEqual({
      kind: 'none',
      query: '¿Sabes cocinar paella?',
    });
    expect(ask('how are you').kind).toBe('none');
  });
});
