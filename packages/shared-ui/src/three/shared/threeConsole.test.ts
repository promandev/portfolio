import { getConsoleFunction, setConsoleFunction } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { quietKnownNotices } from './threeConsole';

describe('quietKnownNotices', () => {
  const warn = vi.fn();
  const say = (message: string) => {
    getConsoleFunction()('warn', message);
  };

  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(warn);
    quietKnownNotices();
  });

  afterEach(() => {
    setConsoleFunction(null as never);
    vi.restoreAllMocks();
    warn.mockClear();
  });

  it('leaves out the notice about the clock', () => {
    say('THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.');

    expect(warn).not.toHaveBeenCalled();
  });

  it('lets every other notice through', () => {
    say('THREE.WebGLRenderer: Context Lost.');

    expect(warn).toHaveBeenCalledWith('THREE.WebGLRenderer: Context Lost.');
  });
});
