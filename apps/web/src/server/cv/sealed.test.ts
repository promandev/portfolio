import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { openSealedFile, sealFile } from './sealed';

describe('sealed files', () => {
  const key = randomBytes(32);
  const plain = Buffer.from('%PDF-1.7 a CV');

  it('opens what was sealed with the same key, and holds nothing readable', () => {
    const sealed = sealFile(plain, key);

    expect(sealed.includes(plain)).toBe(false);
    expect(openSealedFile(sealed, key)).toEqual(plain);
  });

  it('refuses another key or a changed byte', () => {
    const sealed = sealFile(plain, key);
    const changed = Buffer.from(sealed);
    changed[changed.length - 1] = (changed.at(-1) ?? 0) ^ 1;

    expect(() => openSealedFile(sealed, randomBytes(32))).toThrow();
    expect(() => openSealedFile(changed, key)).toThrow();
  });
});
