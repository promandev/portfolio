import { getSoundPreference } from './preference';

export type Cue = 'hover' | 'press' | 'on';

const cues: Record<Cue, { frequencies: number[]; step: number; volume: number }> = {
  hover: { frequencies: [1320], step: 0.03, volume: 0.015 },
  press: { frequencies: [660, 990], step: 0.045, volume: 0.04 },
  on: { frequencies: [440, 660, 880], step: 0.07, volume: 0.04 },
};

let audio: AudioContext | null = null;

const schedule = (context: AudioContext, cue: Cue) => {
  const { frequencies, step, volume } = cues[cue];

  frequencies.forEach((frequency, index) => {
    const start = context.currentTime + index * step;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(volume, start + 0.004);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + step);
    oscillator.connect(envelope).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + step);
  });
};

// Two seconds of noise, made once: white for the crack and a deeper, smoothed version of it for the
// rumble.
let noise: { white: AudioBuffer; deep: AudioBuffer } | null = null;

const noiseFor = (context: AudioContext) => {
  if (noise?.white.sampleRate === context.sampleRate) return noise;
  const length = Math.floor(context.sampleRate * 2);
  const white = context.createBuffer(1, length, context.sampleRate);
  const deep = context.createBuffer(1, length, context.sampleRate);
  const whiteData = white.getChannelData(0);
  const deepData = deep.getChannelData(0);
  let level = 0;
  for (let sample = 0; sample < length; sample += 1) {
    const value = Math.random() * 2 - 1;
    level = (level + 0.02 * value) / 1.02;
    whiteData[sample] = value;
    deepData[sample] = level * 3.5;
  }
  noise = { white, deep };
  return noise;
};

const envelope = (context: AudioContext, start: number, peak: number, fade: number) => {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + fade);
  return gain;
};

// A distant explosion, all synthesized: a thump that drops in pitch, a short crack and a rumble
// whose low-pass closes as it fades.
const blast = (context: AudioContext) => {
  const start = context.currentTime + 0.01;
  const { white, deep } = noiseFor(context);
  const out = context.createGain();
  out.gain.value = 0.35;
  out.connect(context.createDynamicsCompressor()).connect(context.destination);

  const thump = context.createOscillator();
  thump.type = 'sine';
  thump.frequency.setValueAtTime(130, start);
  thump.frequency.exponentialRampToValueAtTime(34, start + 0.6);
  thump.connect(envelope(context, start, 1, 0.9)).connect(out);
  thump.start(start);
  thump.stop(start + 1);

  const crack = context.createBufferSource();
  crack.buffer = white;
  const band = context.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.setValueAtTime(1800, start);
  band.Q.value = 0.8;
  crack
    .connect(band)
    .connect(envelope(context, start, 0.5, 0.35))
    .connect(out);
  crack.start(start);
  crack.stop(start + 0.4);

  const rumble = context.createBufferSource();
  rumble.buffer = deep;
  const low = context.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.setValueAtTime(2400, start);
  low.frequency.exponentialRampToValueAtTime(90, start + 1.6);
  rumble
    .connect(low)
    .connect(envelope(context, start, 0.9, 1.9))
    .connect(out);
  rumble.start(start);
  rumble.stop(start + 2);
};

// Browsers only let audio start from a click or a key press, so only those may create the context.
export const playFromGesture = (cue: Cue) => {
  audio ??= new AudioContext();
  const context = audio;
  void context.resume().then(() => {
    schedule(context, cue);
  });
};

export const playIfRunning = (cue: Cue) => {
  if (audio?.state === 'running') schedule(audio, cue);
};

// The blast comes a moment after the click that fires, once the press cue has started the audio;
// it stays silent unless the visitor turned the sound on.
export const playBlast = () => {
  if (audio?.state === 'running' && getSoundPreference()) blast(audio);
};
