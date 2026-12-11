import { beforeEach, describe, expect, it, vi } from 'vitest';
import { detectQuality } from './useRenderQuality';

type Device = {
  reducedMotion?: boolean;
  touch?: boolean;
  screen?: { width: number; height: number };
  cores?: number;
};

const desktop = { width: 1920, height: 1080 };

const detectOn = ({ reducedMotion, touch, screen = desktop, cores = 8 }: Device) => {
  vi.stubGlobal('screen', screen);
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

  it('lowers the quality on tablets and with few cores', () => {
    expect(detectOn({ touch: true, screen: { width: 768, height: 1024 } })).toBe('low');
    expect(detectOn({ cores: 4 })).toBe('low');
  });

  it('draws nothing on phones, whichever way they are held', () => {
    expect(detectOn({ touch: true, screen: { width: 390, height: 844 } })).toBe('off');
    expect(detectOn({ touch: true, screen: { width: 844, height: 390 } })).toBe('off');
  });

  it('draws nothing with reduced motion or without WebGL 2', () => {
    expect(detectOn({ reducedMotion: true })).toBe('off');

    vi.unstubAllGlobals();
    expect(detectOn({})).toBe('off');
  });
});
