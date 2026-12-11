import { beforeEach, describe, expect, it, vi } from 'vitest';
import { detectQuality } from './useRenderQuality';

type Device = {
  reducedMotion?: boolean;
  touch?: boolean;
  cores?: number;
};

const detectOn = ({ reducedMotion, touch, cores = 8 }: Device) => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: Boolean(query.includes('reduced-motion') ? reducedMotion : touch),
  }));
  Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, value: cores });
  return detectQuality();
};

describe('detectQuality', () => {
  beforeEach(() => {
    vi.stubGlobal('WebGL2RenderingContext', {});
  });

  it('gives a capable computer the full scene', () => {
    expect(detectOn({})).toBe('high');
  });

  it('lowers the quality on touch devices and with few cores', () => {
    expect(detectOn({ touch: true })).toBe('low');
    expect(detectOn({ cores: 4 })).toBe('low');
  });

  it('draws nothing with reduced motion or without WebGL 2', () => {
    expect(detectOn({ reducedMotion: true })).toBe('off');

    vi.unstubAllGlobals();
    expect(detectOn({})).toBe('off');
  });
});
