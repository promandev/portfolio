import { trench } from './trench';

export type CameraPose = {
  position: readonly [number, number, number];
  lookAt: readonly [number, number, number];
  roll: number;
};

const lookAhead = 14;
const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

// A straight run down the trench with a slow sway and roll. Both depend on the progress and not
// on the clock, so a page at rest never asks for another frame.
export const cameraPose = (progress: number): CameraPose => {
  const p = Math.min(1, Math.max(0, progress));
  const z = -p * (trench.length - 2);
  const x = Math.sin(p * Math.PI * 7) * 0.35;
  const y = 0.2 + Math.sin(p * Math.PI * 5) * 0.12;

  return {
    position: [x, y, z],
    lookAt: [x * 0.4, y * 0.6, z - lookAhead],
    roll: Math.sin(p * Math.PI * 4) * 0.025,
  };
};

// How far the picture is pushed up, as a fraction of the height, so that the end of the trench
// rises into the gap above the contact plate instead of hiding behind it.
export const viewLift = (progress: number) => smoothstep(0.78, 1, progress) * 0.19;
