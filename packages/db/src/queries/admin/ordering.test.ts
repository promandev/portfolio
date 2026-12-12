import { describe, expect, it } from 'vitest';
import { freeSlug, moved } from './ordering';

describe('moved', () => {
  it('moves one place and stops at the ends', () => {
    expect(moved(['a', 'b', 'c'], 'b', 'up')).toEqual(['b', 'a', 'c']);
    expect(moved(['a', 'b', 'c'], 'b', 'down')).toEqual(['a', 'c', 'b']);
    expect(moved(['a', 'b', 'c'], 'a', 'up')).toEqual(['a', 'b', 'c']);
    expect(moved(['a', 'b', 'c'], 'c', 'down')).toEqual(['a', 'b', 'c']);
  });
});

describe('freeSlug', () => {
  it('drops accents and symbols', () => {
    expect(freeSlug('Gestión & Diseño, S.L.', [])).toBe('gestion-diseno-s-l');
  });

  it('numbers a name already taken, and names what has no letters', () => {
    expect(freeSlug('Avyra', ['avyra', 'avyra-2'])).toBe('avyra-3');
    expect(freeSlug('???', [])).toBe('entry');
  });
});
