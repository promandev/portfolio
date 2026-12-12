import type { Point } from './shape';
import { targetDepth, trench } from './trench';

// The battle on the way down. Besides the two emplacements on the rim, guns the camera never gets
// to see fire up the trench: set in the walls, on the lip of one or far down the middle in the
// haze. They open up after the first view, fire harder on every flight and fall silent before the
// end, which is left to the lock and the shot.
export const battle = {
  opens: 30,
  fiercest: 520,
  fading: 560,
  silent: 595,
  // Volleys a second at the fiercest, while the camera flies at full pace.
  volleys: 8,
  boltSpeed: 58,
  // How far ahead of the camera a hidden gun can be.
  nearest: 50,
  farthest: 150,
} as const;

// Three kinds of shot: one that flies just past the camera, which sidesteps it; one that strikes
// the wall or the floor a little ahead with a flash; and one that crosses above the trench from
// one side to the other. `side` is the side of the camera a passing shot goes by, and 0 for the
// others. A twin shot leaves two barrels at once.
export type ShotKind = 'pass' | 'hit' | 'over';
export type PlannedShot = { kind: ShotKind; from: Point; to: Point; side: number; twin: boolean };

type Random = () => number;

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const between = (random: Random, from: number, to: number) => from + random() * (to - from);
const sideOf = (random: Random) => (random() < 0.5 ? -1 : 1);

// How hard the hidden guns fire at a given distance down the run, from 0 to 1.
export const heatAt = (distance: number) => {
  if (distance < battle.opens || distance >= battle.silent) return 0;
  const build = smoothstep(battle.opens, battle.fiercest, distance);
  const fall = 1 - smoothstep(battle.fading, battle.silent, distance);
  return (0.4 + 0.6 * build) * fall;
};

// A hidden gun somewhere ahead of the camera, never inside a wall and never past the end wall.
const hiddenGun = (random: Random, camera: Point): Point => {
  const room = targetDepth + camera[2] - 8;
  const z = camera[2] - Math.min(room, between(random, battle.nearest, battle.farthest));
  const side = sideOf(random);
  const place = random();
  if (place < 0.4) {
    return [side * (trench.halfWidth - 0.3), between(random, 1, trench.depth - 1), z];
  }
  if (place < 0.7) {
    return [side * between(random, 3, 3.9), trench.depth + between(random, 0.3, 1.4), z];
  }
  return [between(random, -2.5, 2.5), between(random, 1.5, trench.depth - 1.5), z];
};

// A shot from one rim to the other, high enough above the trench to be seen from inside it.
const crossing = (random: Random, camera: Point): PlannedShot => {
  const side = sideOf(random);
  const height = () => trench.depth + between(random, 3, 7);
  const from: Point = [
    side * between(random, 9, 13),
    height(),
    camera[2] - between(random, 40, 90),
  ];
  const to: Point = [-side * between(random, 9, 13), height(), from[2] + between(random, 10, 35)];
  return { kind: 'over', from, to, side: 0, twin: random() < 0.55 };
};

// Plans one shot at the camera as it flies at `speed` units a second. Shots are aimed at where the
// camera will be when they get there, so a passing shot still passes close and a strike still
// lands in sight. Without a gun the shot comes from a hidden one.
export const planShot = (
  random: Random,
  camera: Point,
  speed: number,
  gun?: Point,
): PlannedShot => {
  const roll = random();
  if (!gun && roll >= 0.86) return crossing(random, camera);

  const from = gun ?? hiddenGun(random, camera);
  const twin = random() < 0.55;
  const away = camera[2] - from[2];

  if (roll < 0.58) {
    const miss = between(random, 1.5, 2.6);
    let side = sideOf(random);
    if (Math.abs(camera[0] + side * miss) > trench.halfWidth - 0.4) side = -side;
    const flown = (speed * away) / (battle.boltSpeed + speed);
    return {
      kind: 'pass',
      from,
      to: [camera[0] + side * miss, camera[1] + between(random, -0.4, 1), camera[2] - flown * 0.85],
      side,
      twin,
    };
  }

  const short = Math.min(away * 0.5, between(random, 7, 28));
  const flown = (speed * (away - short)) / (battle.boltSpeed + speed);
  const z = camera[2] - short - flown;
  const to: Point =
    random() < 0.7
      ? [sideOf(random) * (trench.halfWidth - 0.6), between(random, 0.6, trench.depth - 0.8), z]
      : [between(random, -3, 3), 0.3, z];
  return { kind: 'hit', from, to, side: 0, twin };
};
