import { seededRandom } from '../../../utils/random';

type Segments = number[];

export const trench = {
  length: 72,
  step: 2,
  halfWidth: 3,
  floor: -1.6,
  top: 2.4,
  portalEvery: 6,
  seed: 61,
} as const;

// The end wall, where the target hangs.
export const targetDepth = trench.length + 0.5;

const segment = (
  out: Segments,
  a: readonly [number, number, number],
  b: readonly [number, number, number],
) => {
  out.push(...a, ...b);
};

const panelFrame = (out: Segments, side: number, z: number, low: number, high: number) => {
  const x = side * trench.halfWidth;
  const near = z - 0.25;
  const far = z - trench.step + 0.25;
  segment(out, [x, low, near], [x, low, far]);
  segment(out, [x, high, near], [x, high, far]);
  segment(out, [x, low, near], [x, high, near]);
  segment(out, [x, low, far], [x, high, far]);
};

// A vent or hatch on the wall, the kind of detail that gives the eye something to count.
const hatch = (out: Segments, side: number, z: number, random: () => number) => {
  const x = side * trench.halfWidth;
  const height = 0.4 + random() * 0.4;
  const low = trench.floor + 0.5 + random() * 2;
  const near = z - 0.7;
  const far = z - 1.3;
  panelFrame(out, side, z, low, low + height);
  for (let slat = 1; slat < 4; slat += 1) {
    const y = low + (height * slat) / 4;
    segment(out, [x, y, near], [x, y, far]);
  }
};

// Every line of the trench as pairs of points for line segments: walls, floor, panel joints, a
// frame at each portal and a few hatches. The same seed always gives the same trench.
export const trenchSegments = (): Float32Array => {
  const random = seededRandom(trench.seed);
  const out: Segments = [];
  const { halfWidth: width, floor, top, step, length } = trench;
  const rings = Math.floor(length / step) + 1;

  for (let ring = 0; ring < rings; ring += 1) {
    const z = -ring * step;
    const portal = ring % trench.portalEvery === 0;

    segment(out, [-width, floor, z], [width, floor, z]);
    for (const side of [-1, 1]) {
      segment(out, [side * width, floor, z], [side * width, top, z]);
      segment(out, [side * width, top, z], [side * (width + 0.4), top + 0.2, z]);
    }

    if (portal) {
      segment(out, [-width, top, z], [width, top, z]);
      const inset = 0.45;
      segment(out, [-width + inset, floor, z], [-width + inset, top - inset, z]);
      segment(out, [width - inset, floor, z], [width - inset, top - inset, z]);
      segment(out, [-width + inset, top - inset, z], [width - inset, top - inset, z]);
    }

    if (ring === rings - 1) continue;

    for (const side of [-1, 1]) {
      const x = side * width;
      segment(out, [x, top, z], [x, top, z - step]);
      segment(out, [x, floor, z], [x, floor, z - step]);
      segment(out, [x, 0.5, z], [x, 0.5, z - step]);
      segment(out, [side * 1.1, floor, z], [side * 1.1, floor, z - step]);
      panelFrame(out, side, z, floor + 0.3, 0.2);
      if (random() > 0.55) hatch(out, side, z, random);
    }
    if (ring % 2 === 0) segment(out, [0, floor, z - 0.4], [0, floor, z - step + 0.4]);
  }

  return new Float32Array(out);
};

const circle = (out: Segments, radius: number, steps: number, z: number) => {
  for (let index = 0; index < steps; index += 1) {
    const from = (index / steps) * Math.PI * 2;
    const to = ((index + 1) / steps) * Math.PI * 2;
    segment(
      out,
      [radius * Math.cos(from), radius * Math.sin(from), z],
      [radius * Math.cos(to), radius * Math.sin(to), z],
    );
  }
};

// A plain ring with a cross and four corner brackets, centred on the origin of its own plane.
export const targetSegments = (): Float32Array => {
  const out: Segments = [];
  circle(out, 1.1, 48, 0);
  circle(out, 0.2, 16, 0);

  for (const [from, to] of [
    [0.7, 1.6],
    [-0.7, -1.6],
  ] as const) {
    segment(out, [from, 0, 0], [to, 0, 0]);
    segment(out, [0, from, 0], [0, to, 0]);
  }

  const reach = 1.9;
  const arm = 0.5;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      segment(out, [sx * reach, sy * reach, 0], [sx * (reach - arm), sy * reach, 0]);
      segment(out, [sx * reach, sy * reach, 0], [sx * reach, sy * (reach - arm), 0]);
    }
  }

  return new Float32Array(out);
};
