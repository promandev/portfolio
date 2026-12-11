export type Journey = {
  getProgress: () => number;
  setProgress: (value: number) => void;
  isLocked: () => boolean;
  setLocked: (value: boolean) => void;
  fire: () => void;
  getShots: () => number;
  subscribe: (listener: () => void) => () => void;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

// A small store the scroll writes to and the scene and the HUD read from, so that nothing in
// React re-renders on every frame of a scroll.
export const createJourney = (): Journey => {
  let progress = 0;
  let locked = false;
  let shots = 0;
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
