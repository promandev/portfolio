import { describe, expect, it } from 'vitest';
import { withEmphasis, withoutEmphasis } from './emphasis';
import { formatPeriod, sectorNumber, sentences } from './format';

describe('formatPeriod', () => {
  const running = { start: { year: 2024, month: 8 }, end: null };

  it('writes months in the language of the page', () => {
    expect(formatPeriod(running, 'es', 'actualidad')).toBe('ago 2024 – actualidad');
    expect(formatPeriod(running, 'en', 'present')).toBe('Aug 2024 – present');
  });

  it('writes whole years, once when they are the same', () => {
    const years = { start: { year: 2025 }, end: { year: 2026 } };

    expect(formatPeriod(years, 'en', 'present')).toBe('2025 – 2026');
    expect(formatPeriod({ start: { year: 2019 }, end: { year: 2019 } }, 'en', '')).toBe('2019');
  });
});

describe('text helpers', () => {
  it('turns asterisks into emphasis and leaves markup as text', () => {
    const [before, strong, after] = withEmphasis('a **b** <i>c</i>');

    expect([before, after]).toEqual(['a ', ' <i>c</i>']);
    expect(strong).toMatchObject({ type: 'strong', props: { children: 'b' } });
    expect(withoutEmphasis('a **b**')).toBe('a b');
  });

  it('keeps names with dots inside their sentence', () => {
    expect(sentences('With Node.js and React. Today at hiberus. Before that.', 2)).toEqual([
      'With Node.js and React.',
      'Today at hiberus.',
    ]);
  });

  it('numbers the sectors from one', () => {
    expect([sectorNumber(0), sectorNumber(9)]).toEqual(['01', '10']);
  });
});
