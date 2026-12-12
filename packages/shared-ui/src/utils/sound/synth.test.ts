import { afterEach, describe, expect, it, vi } from 'vitest';

const node = () => ({
  connect: vi.fn((next: unknown) => next),
  start: vi.fn(),
  stop: vi.fn(),
  gain: {
    value: 1,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  },
  frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
  Q: { value: 1 },
  type: '',
  buffer: null as unknown,
});

class FakeAudioContext {
  static made: FakeAudioContext[] = [];
  state = 'running';
  currentTime = 0;
  sampleRate = 8000;
  destination = node();
  sources = 0;
  constructor() {
    FakeAudioContext.made.push(this);
  }
  resume = () => Promise.resolve();
  createGain = () => node();
  createOscillator = () => {
    this.sources += 1;
    return node();
  };
  createBufferSource = () => {
    this.sources += 1;
    return node();
  };
  createBiquadFilter = () => node();
  createDynamicsCompressor = () => node();
  createBuffer = (_channels: number, length: number) => ({
    sampleRate: this.sampleRate,
    getChannelData: () => new Float32Array(length),
  });
}

const load = async () => {
  vi.resetModules();
  FakeAudioContext.made = [];
  vi.stubGlobal('AudioContext', FakeAudioContext);
  return import('.');
};

afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe('playBlast', () => {
  it('stays silent until a click or a key press has started the audio', async () => {
    const sound = await load();
    sound.setSoundPreference(true);
    sound.playBlast();
    expect(FakeAudioContext.made).toHaveLength(0);
  });

  it('stays silent while the sound is off, even once the audio is running', async () => {
    const sound = await load();
    sound.playFromGesture('press');
    await Promise.resolve();
    const [context] = FakeAudioContext.made;
    const before = context?.sources ?? 0;

    sound.setSoundPreference(false);
    sound.playBlast();
    expect(context?.sources).toBe(before);
  });

  it('plays a thump, a crack and a rumble once the sound is on and running', async () => {
    const sound = await load();
    sound.setSoundPreference(true);
    sound.playFromGesture('press');
    await Promise.resolve();
    const [context] = FakeAudioContext.made;
    const before = context?.sources ?? 0;

    sound.playBlast();
    expect(context?.sources).toBe(before + 3);
  });
});
