import { describe, expect, it } from 'vitest';
import { isShortcut, secretWord, typed } from './secret';

const press = (key: string, modifiers: Partial<Parameters<typeof isShortcut>[0]> = {}) => ({
  key,
  code: `Key${key.toUpperCase()}`,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  metaKey: false,
  ...modifiers,
});

describe('secret access', () => {
  it('recognises the word at the end of whatever was typed, in any case', () => {
    let text = '';
    for (const key of 'xxHoloCron') text = typed(text, press(key));

    expect(text).toBe(secretWord);
  });

  it('ignores keys that type nothing and keys held with a modifier', () => {
    expect(typed('holo', press('Shift'))).toBe('holo');
    expect(typed('holo', press('c', { ctrlKey: true }))).toBe('holo');
  });

  it('recognises Ctrl+Shift+K and nothing close to it', () => {
    expect(isShortcut(press('k', { ctrlKey: true, shiftKey: true }))).toBe(true);
    expect(isShortcut(press('k', { ctrlKey: true }))).toBe(false);
    expect(isShortcut(press('k', { ctrlKey: true, shiftKey: true, altKey: true }))).toBe(false);
  });
});
