import type { Assistant, AssistantIndex, IndexedProject, Reply } from './types';
import { fillers, normalize, topics } from './words';

type Term = { name: string; aliases: Set<string> };

// "Next.js (App Router)" in the arsenal and "Next.js" in a project are the same technology.
const keyOf = (name: string) => {
  const base = normalize(name.replace(/\(.*?\)/g, ' '));
  return base.endsWith('.js') ? base.slice(0, -3) : base;
};

const aliasesOf = (name: string) =>
  [normalize(name), normalize(name.replace(/\(.*?\)/g, ' ')), keyOf(name)].filter(Boolean);

const termsOf = (index: AssistantIndex) => {
  const terms = new Map<string, Term>();
  const names = [
    ...index.projects.flatMap(({ technologies }) => technologies),
    ...index.skillGroups.flatMap(({ skills }) => skills),
  ];
  for (const name of names) {
    const term = terms.get(keyOf(name)) ?? { name, aliases: new Set<string>() };
    for (const alias of aliasesOf(name)) term.aliases.add(alias);
    terms.set(keyOf(name), term);
  }
  return terms;
};

const says = (text: string, phrase: string) => ` ${text} `.includes(` ${phrase} `);

// The longest names go first and are taken out of the question, so that "React Native" is not
// also read as "React".
const mentioned = (question: string, terms: Map<string, Term>) => {
  const candidates = [...terms]
    .flatMap(([key, { aliases }]) => [...aliases].map((alias) => ({ key, alias })))
    .sort((one, other) => other.alias.length - one.alias.length);

  let rest = ` ${question} `;
  const found = new Set<string>();
  for (const { key, alias } of candidates) {
    if (!rest.includes(` ${alias} `)) continue;
    found.add(key);
    rest = rest.replace(` ${alias} `, ' ');
  }
  return [...found];
};

const everything = (project: IndexedProject) =>
  normalize(
    [
      project.name,
      project.summary,
      project.employer,
      project.text,
      project.technologies.join(' '),
    ].join(' '),
  );

export const createAssistant = (index: AssistantIndex): Assistant => {
  const terms = termsOf(index);
  // What each project is made of: the technologies it lists and those its texts name.
  const projects = index.projects.map((project) => {
    const words = everything(project);
    const uses = new Set([...project.technologies.map(keyOf), ...mentioned(words, terms)]);
    return { project, words, uses };
  });

  const aboutTechnology = (keys: string[]): Reply => {
    const wanted = keys.flatMap((key) => terms.get(key) ?? []);
    return {
      kind: 'technology',
      names: wanted.map(({ name }) => name),
      projects: projects
        .filter(({ uses }) => keys.some((key) => uses.has(key)))
        .map(({ project }) => project),
      groups: index.skillGroups
        .filter(({ skills }) => skills.some((name) => keys.includes(keyOf(name))))
        .map(({ label }) => label),
    };
  };

  const aboutTopic = (topic: (typeof topics)[number][0]): Reply => {
    switch (topic) {
      case 'availability':
        return { kind: topic, available: index.available };
      case 'education':
        return { kind: topic, studies: index.education };
      case 'languages':
        return { kind: topic, languages: index.languages };
      case 'experience':
        return { kind: topic, years: index.years, employers: index.employers };
      case 'stack':
        return { kind: topic, groups: index.skillGroups };
      case 'projects':
        return { kind: topic, projects: index.projects };
      default:
        return { kind: topic };
    }
  };

  return {
    ask: (question) => {
      const asked = question.trim();
      if (asked === '?') return { kind: 'help' };
      const normalized = normalize(asked);

      const named = index.projects.filter(
        ({ name, slug }) => says(normalized, normalize(name)) || says(normalized, slug),
      );
      const [first] = named;
      if (first) {
        return named.length === 1
          ? { kind: 'project', project: first }
          : { kind: 'projects', projects: named };
      }

      const technologies = mentioned(normalized, terms);
      if (technologies.length) return aboutTechnology(technologies);

      const words = normalized.split(' ').filter(Boolean);
      const topic = topics.find(([, keywords]) => words.some((word) => keywords.has(word)));
      if (topic) return aboutTopic(topic[0]);

      const sought = words.filter((word) => word.length >= 3 && !fillers.has(word));
      const matching = projects.filter(({ words: text }) =>
        sought.every((word) => ` ${text}`.includes(` ${word}`)),
      );
      return sought.length && matching.length
        ? { kind: 'search', query: asked, projects: matching.map(({ project }) => project) }
        : { kind: 'none', query: asked };
    },
  };
};
