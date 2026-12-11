import { describe, expect, it } from 'vitest';
import { defaultLocale, locales, messages } from './index';

type Entry = [key: string, value: unknown];

const flatten = (node: unknown, path: string[] = []): Entry[] => {
  if (typeof node === 'object' && node !== null) {
    return Object.entries(node).flatMap(([key, value]) => flatten(value, [...path, key]));
  }
  return [[path.join('.'), node]];
};

const placeholders = (text: unknown) =>
  [...String(text).matchAll(/\{\s*(\w+)/g)].map((match) => match[1]).sort();

const reference = new Map(flatten(messages[defaultLocale]));

describe.each(locales)('%s catalog', (locale) => {
  const catalog = new Map(flatten(messages[locale]));

  it('has exactly the keys of the default locale', () => {
    expect([...catalog.keys()].sort()).toEqual([...reference.keys()].sort());
  });

  it('has no empty or non-text values', () => {
    const invalid = [...catalog].filter(
      ([, value]) => typeof value !== 'string' || value.trim() === '',
    );
    expect(invalid).toEqual([]);
  });

  it('uses the same message arguments as the default locale', () => {
    for (const [key, value] of catalog) {
      expect(placeholders(value), key).toEqual(placeholders(reference.get(key)));
    }
  });
});
