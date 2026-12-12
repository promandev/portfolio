export type Journey = {
  getProgress: () => number;
  setProgress: (value: number) => void;
  isLocked: () => boolean;
  setLocked: (value: boolean) => void;
  // Where the end of the trench sits on screen, as a fraction of the height from the top.
  getHorizon: () => number;
  setHorizon: (value: number) => void;
  // The section the visitor is reading, counted from 0 in the order of the page.
  getStage: () => number;
  setStage: (value: number) => void;
  fire: () => void;
  getShots: () => number;
  subscribe: (listener: () => void) => () => void;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export const horizonRange = { min: 0.08, max: 0.5, resting: 0.5 } as const;

// A small store the scroll writes to and the scene and the HUD read from, so that nothing in
// React re-renders on every frame of a scroll.
export const createJourney = (): Journey => {
  let progress = 0;
  let locked = false;
  let horizon: number = horizonRange.resting;
  let shots = 0;
  let stage = 0;
  const listeners = new Set<() => void>();
  const notify = () => {
    for (const listener of listeners) listener();
  };

  return {
    getProgress: () => progress,
    setProgress: (value) => {
      const next = clamp(value);
      if (next === progress) return;
      progress = next;
      notify();
    },
    isLocked: () => locked,
    setLocked: (value) => {
      if (value === locked) return;
      locked = value;
      notify();
    },
    getHorizon: () => horizon,
    setHorizon: (value) => {
      const next = Math.min(horizonRange.max, Math.max(horizonRange.min, value));
      if (next === horizon) return;
      horizon = next;
      notify();
    },
    getStage: () => stage,
    setStage: (value) => {
      const next = Math.max(0, Math.round(value));
      if (next === stage) return;
      stage = next;
      notify();
    },
    fire: () => {
      shots += 1;
      notify();
    },
    getShots: () => shots,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};
