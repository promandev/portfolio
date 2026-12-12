import { seededRandom } from '../../../utils/random';
import { box, createShape, light, type Shape } from './shape';

export type Detail = 'high' | 'low';

// The trench is built from a few modules of the same length that repeat down the run, so a long
// flight costs the same as a short one. The camera never sees far enough to notice the repeat.
export const trench = {
  halfWidth: 4,
  depth: 8,
  module: 60,
  variants: 3,
  seed: 61,
  // How far the camera flies from the top of the page to the end, and how far beyond that the
  // end wall stands.
  run: 640,
  standoff: 26,
} as const;

// The end wall, where the target is.
export const targetDepth = trench.run + trench.standoff;

// Rails run the whole length at the same heights in every module, so they never break where two
// modules meet: long unbroken lines are what makes the speed readable.
const rails = [
  { side: -1, y: 1.2 },
  { side: -1, y: 5.4 },
  { side: 1, y: 2.6 },
  { side: 1, y: 6.6 },
] as const;

const between = (random: () => number, from: number, to: number) => from + random() * (to - from);

type Build = { shape: Shape; random: () => number; keep: number; turrets: number[] };

// One stretch of wall between two ribs: a back plate, rows of panels standing out from it, small
// blocks and pipes on the panels and, now and then, a light.
const bay = ({ shape, random, keep }: Build, side: number, far: number, near: number) => {
  const { halfWidth: wall, depth } = trench;
  box(shape, [side * wall, 0, far], [side * (wall + 0.8), depth, near], 0.28);

  const rib = between(random, 0.45, 0.95);
  const ribTop = depth * between(random, 0.7, 1);
  box(shape, [side * wall, 0, near - 0.35], [side * (wall - rib), ribTop, near], 0.85);
  if (random() < 0.6) light(shape, [side * (wall - rib - 0.05), 0.35, near - 0.17], 0.3, 0.4);

  let low = 0.25;
  while (low < depth - 0.4) {
    const high = Math.min(depth - 0.2, low + between(random, 0.9, 2.7));
    const out = between(random, 0.05, 0.35);
    const face = side * (wall - out);
    const [cellFar, cellNear] = [far + 0.1, near - 0.45];
    box(shape, [side * wall, low + 0.05, cellFar], [face, high - 0.05, cellNear], 0.45);

    const blocks = Math.floor(random() * 7 * keep) + (keep === 1 ? 2 : 0);
    for (let block = 0; block < blocks; block += 1) {
      const length = Math.min(cellNear - cellFar - 0.1, between(random, 0.2, 1.1));
      const height = Math.min(high - low - 0.2, between(random, 0.12, 0.6));
      const start = between(random, cellFar + 0.05, cellNear - length - 0.05);
      const bottom = between(random, low + 0.1, high - height - 0.1);
      const reach = between(random, 0.08, 0.45);
      box(
        shape,
        [face, bottom, start],
        [face - side * reach, bottom + height, start + length],
        0.75,
      );
    }

    if (random() < 0.3 * keep && high - low > 1) {
      const length = Math.min(cellNear - cellFar - 0.2, between(random, 0.6, 1.4));
      const start = between(random, cellFar + 0.1, cellNear - length - 0.1);
      const top = between(random, low + 0.85, high - 0.1);
      for (let slat = 0; slat < 5; slat += 1) {
        const y = top - slat * 0.15;
        box(shape, [face, y - 0.05, start], [face - side * 0.07, y, start + length], 0.55);
      }
    }

    if (random() < 0.3 * keep) {
      const y = between(random, low + 0.2, high - 0.3);
      for (let pipe = 0; pipe < 3; pipe += 1) {
        const level = y + pipe * 0.16;
        box(shape, [face, level, cellFar], [face - side * 0.14, level + 0.1, cellNear], 0.6);
      }
    }

    if (random() < 0.22) {
      light(
        shape,
        [face - side * 0.03, between(random, low + 0.2, high - 0.2), (cellFar + cellNear) / 2],
        between(random, 0.16, 0.32),
        random(),
      );
    }
    low = high;
  }
};

const walls = (build: Build) => {
  for (const side of [-1, 1]) {
    let near = 0;
    while (near > -trench.module + 0.01) {
      const far = Math.max(-trench.module, near - between(build.random, 3, 6.5));
      bay(build, side, far, near);
      near = far;
    }
  }

  const { halfWidth: wall, module } = trench;
  for (const { side, y } of rails) {
    box(
      build.shape,
      [side * (wall - 1.15), y - 0.13, -module],
      [side * (wall - 0.85), y + 0.13, 0],
      1,
    );
    for (let z = -3; z > -module; z -= 6) {
      box(
        build.shape,
        [side * (wall - 0.85), y - 0.08, z - 0.12],
        [side * wall, y + 0.08, z + 0.12],
        0.6,
      );
    }
  }
};

// The floor: slabs with seams across, two strips down the middle, blocks along the foot of the
// walls and two rows of runway lights that pull the eye to the far end.
const floor = ({ shape, random, keep }: Build) => {
  const { halfWidth: wall, module } = trench;
  let near = 0;
  while (near > -module + 0.01) {
    const far = Math.max(-module, near - between(random, 2.5, 5));
    box(shape, [-wall, -0.4, far], [wall, 0, near], 0.35);
    const plates = Math.floor(random() * 4 * keep) + 1;
    for (let plate = 0; plate < plates; plate += 1) {
      const width = between(random, 0.3, 1.4);
      const centre = between(random, -wall + 1.8 + width / 2, wall - 1.8 - width / 2);
      const length = Math.min(near - far - 0.3, between(random, 0.4, 2.2));
      const start = between(random, far + 0.15, near - length - 0.15);
      box(
        shape,
        [centre - width / 2, 0, start],
        [centre + width / 2, between(random, 0.03, 0.16), start + length],
        0.45,
      );
    }
    if (random() < 0.5 * keep) {
      const width = between(random, 0.4, 1.2);
      box(shape, [-width, 0, far + 0.4], [width, 0.08, near - 0.4], 0.5);
    }
    near = far;
  }

  for (const side of [-1, 1]) {
    box(shape, [side * 0.9, 0, -module], [side * 1.1, 0.06, 0], 0.55);
    for (let index = 0; index < module / 3; index += 1) {
      light(shape, [side * (wall - 1.4), 0.08, -1.5 - index * 3], 0.22, index % 2 === 0 ? 1 : 0.5);
    }
    for (let z = 0; z > -module + 2; z -= 2) {
      if (random() > 0.6 * keep) continue;
      const height = between(random, 0.2, 0.9);
      box(
        shape,
        [side * between(random, wall - 1.6, wall - 0.8), 0, z - between(random, 0.6, 1.8)],
        [side * wall, height, z],
        0.6,
      );
    }
  }
};

// The surface of the station on both sides of the trench: a bright lip along the edge, blocks and
// towers that stand against the stars, and emplacements that fire across the trench.
const surface = ({ shape, random, keep, turrets }: Build) => {
  const { halfWidth: wall, depth, module } = trench;
  for (const side of [-1, 1]) {
    box(shape, [side * (wall - 0.35), depth, -module], [side * (wall + 1.6), depth + 0.45, 0], 1);

    let near = 0;
    while (near > -module + 0.01) {
      const far = Math.max(-module, near - between(random, 3, 9));
      const blocks = 1 + Math.floor(random() * 3 * keep);
      for (let block = 0; block < blocks; block += 1) {
        const inner = between(random, wall + 1.8, wall + 24);
        const outer = Math.min(wall + 32, inner + between(random, 1.5, 7));
        const tower = inner < wall + 10 && random() < 0.18;
        const height = tower ? between(random, 2, 5) : between(random, 0.2, 1.4);
        box(
          shape,
          [side * inner, depth, far + between(random, 0, 1)],
          [side * outer, depth + height, near - between(random, 0, 1)],
          tower ? 0.8 : 0.5,
        );
      }

      if (random() < 0.4) {
        const z = (far + near) / 2;
        const x = side * (wall + 2.4);
        box(shape, [x - 0.6, depth + 0.45, z - 0.6], [x + 0.6, depth + 1.05, z + 0.6], 0.9);
        box(shape, [x - 0.35, depth + 1.05, z - 0.35], [x + 0.35, depth + 1.5, z + 0.35], 0.9);
        const muzzle = side * (wall + 0.6);
        box(shape, [x, depth + 1.2, z - 0.08], [muzzle, depth + 1.36, z + 0.08], 0.9);
        light(shape, [muzzle, depth + 1.28, z], 0.3, 0.8);
        turrets.push(muzzle, depth + 1.28, z);
      }
      near = far;
    }
  }
};

export type TrenchModule = {
  shape: Shape;
  // The muzzles of the emplacements on this module, as x, y, z triplets.
  turrets: number[];
};

// One module of the trench, from z = 0 back to z = -module. The same variant and detail always
// build the same module.
export const buildModule = (variant: number, detail: Detail = 'high'): TrenchModule => {
  const build: Build = {
    shape: createShape(),
    random: seededRandom(trench.seed + variant * 7919),
    keep: detail === 'high' ? 1 : 0.45,
    turrets: [],
  };
  walls(build);
  floor(build);
  surface(build);
  return { shape: build.shape, turrets: build.turrets };
};

// Which variant stands at a given place down the run: mixed, so the repeat has no rhythm.
export const variantOf = (index: number) =>
  (Math.imul(index + 11, 2654435761) >>> 7) % trench.variants;

// The modules worth drawing around the camera: the one it is in and those ahead, but never one
// that starts past the end wall.
export const modulesAround = (distance: number, slots: number) => {
  const first = Math.max(0, Math.floor(distance / trench.module));
  return Array.from({ length: slots }, (_, slot) => first + slot).filter(
    (index) => index * trench.module < targetDepth,
  );
};

const circle = (out: number[], radius: number, steps: number) => {
  for (let index = 0; index < steps; index += 1) {
    const from = (index / steps) * Math.PI * 2;
    const to = ((index + 1) / steps) * Math.PI * 2;
    out.push(radius * Math.cos(from), radius * Math.sin(from), 0);
    out.push(radius * Math.cos(to), radius * Math.sin(to), 0);
  }
};

// The port in the end wall: rings and spokes, centred on the origin of its own plane.
export const portSegments = (): Float32Array => {
  const out: number[] = [];
  for (const radius of [1.1, 0.82, 0.5, 0.2]) circle(out, radius, 48);
  for (let spoke = 0; spoke < 12; spoke += 1) {
    const angle = (spoke / 12) * Math.PI * 2;
    out.push(0.5 * Math.cos(angle), 0.5 * Math.sin(angle), 0);
    out.push(0.82 * Math.cos(angle), 0.82 * Math.sin(angle), 0);
  }
  return new Float32Array(out);
};

// The lock: a cross and four corner brackets that close in on the port.
export const targetSegments = (): Float32Array => {
  const out: number[] = [];
  for (const [from, to] of [
    [1.25, 1.6],
    [-1.25, -1.6],
  ] as const) {
    out.push(from, 0, 0, to, 0, 0);
    out.push(0, from, 0, 0, to, 0);
  }

  const reach = 1.9;
  const arm = 0.5;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      out.push(sx * reach, sy * reach, 0, sx * (reach - arm), sy * reach, 0);
      out.push(sx * reach, sy * reach, 0, sx * reach, sy * (reach - arm), 0);
    }
  }
  return new Float32Array(out);
};
