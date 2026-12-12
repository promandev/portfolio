import { horizonRange } from '../../../utils/journey';
import { trench, targetDepth } from './trench';

export type CameraPose = {
  position: readonly [number, number, number];
  lookAt: readonly [number, number, number];
  roll: number;
};

export const flight = {
  // Field of view at rest; speed opens it up to `fov + rush`.
  fov: 68,
  rush: 18,
  height: 2.2,
  // The centre of the port in the end wall, where the camera looks at the end of the run.
  port: 4,
  lookAhead: 18,
} as const;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const smoothstep = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

// The line the camera follows down the trench: two slow weaves across it and a rise and fall,
// all measured in distance and never in time.
const weave = (distance: number) =>
  Math.sin(distance * 0.021) * 1.1 + Math.sin(distance * 0.057 + 1.3) * 0.45;
const bob = (distance: number) =>
  Math.sin(distance * 0.033 + 0.4) * 0.7 + Math.sin(distance * 0.09) * 0.2;
const turn = (distance: number) =>
  1.1 * 0.021 * Math.cos(distance * 0.021) + 0.45 * 0.057 * Math.cos(distance * 0.057 + 1.3);

// Where the camera is for a given progress. It weaves and banks into each turn on the way down,
// and straightens up at the end to look the port in the eye. It depends on the progress alone, so
// a page at rest never asks for another frame.
export const cameraPose = (progress: number): CameraPose => {
  const p = clamp(progress);
  const distance = p * trench.run;
  const arrival = smoothstep(0.86, 1, p);
  const free = 1 - arrival;
  const ahead = distance + flight.lookAhead;

  const x = weave(distance) * free;
  const y = flight.height + bob(distance) * free;
  const path = [weave(ahead) * free, flight.height + bob(ahead) * free * 0.6, -ahead] as const;
  const port = [0, flight.port, -targetDepth] as const;

  return {
    position: [x, y, -distance],
    lookAt: [
      path[0] + (port[0] - path[0]) * arrival,
      path[1] + (port[1] - path[1]) * arrival,
      path[2] + (port[2] - path[2]) * arrival,
    ],
    roll: -turn(distance) * 3 * free,
  };
};

// How far the picture is pushed up, as a fraction of the height, so that the end of the trench
// rises into the gap above the contact plate instead of hiding behind it. The horizon is where
// the end should sit; the camera looks at the middle of the screen when it is not pushed.
export const viewLift = (progress: number, horizon: number) =>
  smoothstep(0.86, 1, progress) * (horizonRange.resting - horizon);

// How tall the view is, in world units, at a given distance from the camera at rest.
export const viewHeight = (distance: number) =>
  2 * distance * Math.tan(((flight.fov / 2) * Math.PI) / 180);
