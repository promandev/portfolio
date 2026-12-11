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
