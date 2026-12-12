import { box, createShape, light, type Point, type Shape } from './shape';
import { trench } from './trench';

// Only two emplacements on the whole run, each where an open flight passes on the home page.
// Reading a section covers 1/13 of the run and each flight 3/13, so the first flight spans about
// 49 to 197 units and the second 246 to 394; each emplacement fires on the second half of one.
export const turretPlaces = [
  { side: -1, distance: 178 },
  { side: 1, distance: 372 },
] as const;

// How far short of an emplacement the camera has to be for it to fire.
export const turretRange = { nearest: 12, farthest: 85 } as const;

export type Turret = { shape: Shape; muzzles: Point[] };

// An emplacement on the rim, built around its own place on the run: a plinth, a housing with a cap
// and two barrels pointing back up the trench, at the camera on its way down.
export const buildTurret = (side: number): Turret => {
  const { halfWidth: wall, depth } = trench;
  const shape = createShape();
  const out = (from: number) => side * (wall + from);

  box(shape, [out(0.4), depth, -1.6], [out(3.6), depth + 0.6, 1.6], 0.9);
  box(shape, [out(0.9), depth + 0.6, -1.1], [out(3.1), depth + 1.9, 1.1], 1);
  box(shape, [out(1.3), depth + 1.9, -0.7], [out(2.7), depth + 2.3, 0.6], 0.8);
  box(shape, [out(1.05), depth + 0.85, 1.1], [out(2.95), depth + 1.7, 1.45], 1);

  const muzzles: Point[] = [];
  const height = depth + 1.28;
  for (const reach of [1.5, 2.5]) {
    box(shape, [out(reach - 0.11), height - 0.11, 1.45], [out(reach + 0.11), height + 0.11, 4], 1);
    box(
      shape,
      [out(reach - 0.17), height - 0.17, 3.85],
      [out(reach + 0.17), height + 0.17, 4.3],
      1,
    );
    muzzles.push([out(reach), height, 4.4]);
  }
  for (const z of [-0.6, 0.6]) light(shape, [out(0.88), depth + 1.6, z], 0.32, 1);

  return { shape, muzzles };
};

// Every emplacement with its shape, built around its own place, and its muzzles on the run itself.
export const emplacements = turretPlaces.map((place) => {
  const turret = buildTurret(place.side);
  return {
    ...place,
    shape: turret.shape,
    muzzles: turret.muzzles.map(([x, y, z]): Point => [x, y, z - place.distance]),
  };
});
