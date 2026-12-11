import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundToggle } from './SoundToggle';
import { setSoundPreference } from './utils/preference';

const started = vi.fn();
let contexts = 0;

class FakeAudioContext {
  currentTime = 0;
  state = 'running';
  destination = {};

  constructor() {
    contexts += 1;
  }

  resume = () => Promise.resolve();

  createOscillator = () => ({
    type: 'sine',
    frequency: { setValueAtTime: vi.fn() },
    connect: <Node,>(node: Node) => node,
    start: started,
    stop: vi.fn(),
  });

  createGain = () => ({
    gain: {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
  });
}

const view = () =>
  render(
    <>
      <SoundToggle label="Sonido" />
      <a href="#projects">Proyectos</a>
    </>,
  );

const pressLink = () => {
  fireEvent.click(screen.getByRole('link', { name: 'Proyectos' }));
};

describe('SoundToggle', () => {
  beforeEach(() => {
    vi.stubGlobal('AudioContext', FakeAudioContext);
    setSoundPreference(false);
    started.mockClear();
  });

  it('starts off and stays silent', () => {
    view();

    expect(screen.getByRole('button', { name: 'Sonido' })).toHaveAttribute('aria-pressed', 'false');
    pressLink();
    expect(contexts).toBe(0);
  });

  it('plays cues only while it is on', async () => {
    view();
    const toggle = screen.getByRole('button', { name: 'Sonido' });

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await vi.waitFor(() => {
      expect(started).toHaveBeenCalled();
    });

    started.mockClear();
    pressLink();
    await vi.waitFor(() => {
      expect(started).toHaveBeenCalled();
    });

    fireEvent.click(toggle);
    started.mockClear();
    pressLink();
    await Promise.resolve();
    expect(started).not.toHaveBeenCalled();
  });
});
