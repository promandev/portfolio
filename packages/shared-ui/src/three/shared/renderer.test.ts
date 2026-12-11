import { describe, expect, it } from 'vitest';
import { isSoftwareRenderer } from './renderer';

const context = (name: string | null) => ({
  getExtension: () => (name === null ? null : { UNMASKED_RENDERER_WEBGL: 1 }),
  getParameter: () => name,
});

describe('isSoftwareRenderer', () => {
  it('tells a software renderer from a graphics card', () => {
    expect(isSoftwareRenderer(context('Google SwiftShader'))).toBe(true);
    expect(isSoftwareRenderer(context('llvmpipe (LLVM 19)'))).toBe(true);
    expect(isSoftwareRenderer(context('ANGLE (NVIDIA, GeForce GTX 660, D3D11)'))).toBe(false);
  });

  it('assumes a graphics card when the browser does not say', () => {
    expect(isSoftwareRenderer(context(null))).toBe(false);
  });
});
