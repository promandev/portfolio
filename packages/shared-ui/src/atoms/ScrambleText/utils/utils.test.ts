import { describe, expect, it } from 'vitest';
import { SCRAMBLE_GLYPHS, scrambleFrame, splitWords } from './utils';

const text = 'Senior Full Stack Engineer';

describe('scrambleFrame', () => {
  it('keeps length and spaces while nothing is revealed', () => {
    const frame = scrambleFrame(text, 0, () => 0);

    expect(frame).toHaveLength(text.length);
    expect(splitWords(frame).map((part) => part.length)).toEqual(
      splitWords(text).map((part) => part.length),
    );
    expect(frame.replaceAll(' ', '')).toBe(
      SCRAMBLE_GLYPHS.charAt(0).repeat(text.replaceAll(' ', '').length),
    );
  });

  it('reveals the text from the start as progress grows', () => {
    expect(scrambleFrame(text, 0.5, () => 0).startsWith(text.slice(0, 13))).toBe(true);
  });

  it('returns the real text once complete, even past the end', () => {
    expect(scrambleFrame(text, 1)).toBe(text);
    expect(scrambleFrame(text, 4)).toBe(text);
  });
});
