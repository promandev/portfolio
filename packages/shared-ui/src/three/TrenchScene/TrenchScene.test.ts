import { describe, expect, it } from 'vitest';
import { seededRandom } from '../../utils/random';
import { battle, heatAt, planShot, type PlannedShot } from './utils/fire';
import { cameraPose, flight, viewLift } from './utils/path';
import { buildTurret, emplacements, turretPlaces, turretRange } from './utils/turrets';
import {
  buildModule,
  modulesAround,
  portSegments,
  targetDepth,
  targetSegments,
  trench,
  variantOf,
} from './utils/trench';

const distance = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(...a.map((value, index) => value - (b[index] ?? 0)));

describe('cameraPose', () => {
  it('puts the camera and its target in different places at the start and at the end', () => {
    const start = cameraPose(0);
    const end = cameraPose(1);

    expect(distance(start.position, end.position)).toBeGreaterThan(trench.run / 2);
    expect(distance(start.lookAt, end.lookAt)).toBeGreaterThan(trench.run / 2);
  });

  it('always looks down the trench', () => {
    for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
      const pose = cameraPose(progress);
      expect(pose.lookAt[2]).toBeLessThan(pose.position[2]);
    }
  });

  it('stays between the walls and above the floor on the way down', () => {
    for (let progress = 0; progress <= 1; progress += 0.01) {
      const [x, y] = cameraPose(progress).position;
      expect(Math.abs(x)).toBeLessThan(trench.halfWidth - 1.5);
      expect(y).toBeGreaterThan(1);
      expect(y).toBeLessThan(trench.depth - 2);
    }
  });

  it('ends level, looking straight at the port', () => {
    const end = cameraPose(1);
    expect(end.position[0]).toBeCloseTo(0);
    expect(end.roll).toBeCloseTo(0);
    expect(distance(end.lookAt, [0, flight.port, -targetDepth])).toBeCloseTo(0);
  });

  it('keeps out of range progress inside the trench', () => {
    expect(cameraPose(-3)).toEqual(cameraPose(0));
    expect(cameraPose(7)).toEqual(cameraPose(1));
  });

  it('stays short of the end wall', () => {
    expect(Math.abs(cameraPose(1).position[2])).toBeLessThan(targetDepth - 10);
  });

  it('does not depend on time, so the same progress is always the same view', () => {
    expect(cameraPose(0.4)).toEqual(cameraPose(0.4));
  });
});

describe('viewLift', () => {
  it('only lifts the picture near the end', () => {
    expect(viewLift(0, 0.27)).toBe(0);
    expect(viewLift(0.5, 0.27)).toBe(0);
    expect(viewLift(1, 0.27)).toBeCloseTo(0.23);
  });

  it('does not lift at all when the end already sits at the middle', () => {
    expect(viewLift(1, 0.5)).toBe(0);
  });
});

describe('buildModule', () => {
  const module = buildModule(0);

  it('is the same module every time for the same variant', () => {
    expect(buildModule(0)).toEqual(module);
  });

  it('gives every variant a different look', () => {
    expect(buildModule(1).shape.faces).not.toEqual(module.shape.faces);
    expect(buildModule(2).shape.faces).not.toEqual(buildModule(1).shape.faces);
  });

  it('is made of whole triangles and whole edges, each with its own brightness', () => {
    const { faces, shades, edges, glows, lights, lightSizes, lightTints } = module.shape;
    expect(faces.length % 9).toBe(0);
    expect(shades.length).toBe(faces.length / 3);
    expect(edges.length % 6).toBe(0);
    expect(glows.length).toBe(edges.length / 3);
    expect(lightSizes.length).toBe(lights.length / 3);
    expect(lightTints.length).toBe(lights.length / 3);
  });

  // Extremes of every point, worked out once: one assertion per bound instead of one per point.
  const extent = (points: readonly number[]) => {
    const low = [Infinity, Infinity, Infinity];
    const high = [-Infinity, -Infinity, -Infinity];
    points.forEach((value, index) => {
      const axis = index % 3;
      low[axis] = Math.min(low[axis] ?? value, value);
      high[axis] = Math.max(high[axis] ?? value, value);
    });
    return { low, high };
  };

  it('stays inside its own stretch of trench and the surface around it', () => {
    const { faces, edges, lights } = module.shape;
    const { low, high } = extent([...faces, ...edges, ...lights]);
    expect(Math.max(Math.abs(low[0] ?? 0), Math.abs(high[0] ?? 0))).toBeLessThanOrEqual(
      trench.halfWidth + 32.001,
    );
    expect(low[1]).toBeGreaterThanOrEqual(-0.401);
    expect(high[1]).toBeLessThanOrEqual(trench.depth + 5.001);
    expect(high[2]).toBeLessThanOrEqual(0.001);
    expect(low[2]).toBeGreaterThanOrEqual(-trench.module - 0.001);
  });

  it('keeps the walls clear for the camera', () => {
    const { faces } = module.shape;
    let inTheWay = 0;
    for (let index = 0; index < faces.length; index += 3) {
      const x = faces[index] ?? 0;
      const y = faces[index + 1] ?? 0;
      if (y > 0.2 && y < trench.depth && Math.abs(x) <= trench.halfWidth - 1.7) inTheWay += 1;
    }
    expect(inTheWay).toBe(0);
  });

  it('stays light enough to draw a few at a time', () => {
    expect(module.shape.faces.length / 9).toBeLessThan(20_000);
    expect(module.shape.edges.length / 6).toBeLessThan(20_000);
  });

  it('keeps less detail on modest devices', () => {
    expect(buildModule(0, 'low').shape.faces.length).toBeLessThan(module.shape.faces.length);
  });
});

describe('modulesAround', () => {
  it('shows the module the camera is in and those ahead of it', () => {
    expect(modulesAround(0, 3)).toEqual([0, 1, 2]);
    expect(modulesAround(trench.module * 2.5, 3)).toEqual([2, 3, 4]);
  });

  it('never shows a module past the end wall', () => {
    const last = Math.ceil(targetDepth / trench.module) - 1;
    expect(Math.max(...modulesAround(trench.run, 4))).toBe(last);
  });

  it('gives every place a variant that exists', () => {
    for (let index = 0; index < 40; index += 1) {
      expect(variantOf(index)).toBeGreaterThanOrEqual(0);
      expect(variantOf(index)).toBeLessThan(trench.variants);
    }
    expect(new Set(Array.from({ length: 12 }, (_, index) => variantOf(index))).size).toBe(
      trench.variants,
    );
  });
});

describe('the port and the lock', () => {
  it('are drawn flat around their own centre', () => {
    for (const points of [portSegments(), targetSegments()]) {
      expect(points.length % 6).toBe(0);
      for (let index = 2; index < points.length; index += 3) expect(points[index]).toBe(0);
    }
  });
});

describe('the emplacements', () => {
  it('are only two, each firing over its own stretch and well before the end wall', () => {
    expect(turretPlaces).toHaveLength(2);
    const [first, second] = turretPlaces;
    expect(first.distance + turretRange.farthest).toBeLessThan(second.distance + 1);
    expect(second.distance).toBeLessThan(trench.run - turretRange.farthest);
    expect(first.distance - turretRange.farthest).toBeGreaterThan(0);
  });

  it('stand on the rim, outside the trench, with the barrels pointing back up it', () => {
    for (const side of [-1, 1]) {
      const { shape, muzzles } = buildTurret(side);
      for (let index = 0; index < shape.faces.length; index += 3) {
        expect((shape.faces[index] ?? 0) * side).toBeGreaterThan(trench.halfWidth);
        expect(shape.faces[index + 1]).toBeGreaterThanOrEqual(trench.depth);
      }
      expect(muzzles).toHaveLength(2);
      for (const [x, y, z] of muzzles) {
        expect(x * side).toBeGreaterThan(trench.halfWidth);
        expect(y).toBeGreaterThan(trench.depth);
        expect(z).toBeGreaterThan(0);
      }
    }
  });
});

describe('the battle', () => {
  it('opens up after the first view, grows on every flight and falls silent before the end', () => {
    expect(heatAt(0)).toBe(0);
    expect(heatAt(battle.opens - 1)).toBe(0);
    const [first, second, third] = [150, 320, 500].map(heatAt);
    expect(first).toBeGreaterThan(0);
    expect(second).toBeGreaterThan(first ?? 0);
    expect(third).toBeGreaterThan(second ?? 0);
    expect(heatAt(battle.silent)).toBe(0);
    expect(heatAt(trench.run)).toBe(0);
    for (let distance = 0; distance <= trench.run; distance += 5) {
      expect(heatAt(distance)).toBeLessThanOrEqual(1);
    }
  });

  const volley = (seed: number) => {
    const random = seededRandom(seed);
    const shots: { shot: PlannedShot; camera: readonly [number, number, number] }[] = [];
    const range = battle.silent - battle.opens;
    for (let step = 0; step < range; step += 3) {
      const distance = battle.opens + step;
      const [x, y, z] = cameraPose(distance / trench.run).position;
      const camera = [x, y, z] as const;
      shots.push({ shot: planShot(random, camera, 20 + (distance % 90)), camera });
    }
    return shots;
  };

  it('fires from ahead of the camera, never from inside a wall or past the end wall', () => {
    for (const { shot, camera } of volley(7)) {
      const [x, y, z] = shot.from;
      expect(z).toBeLessThan(camera[2] - 20);
      expect(-z).toBeLessThan(targetDepth);
      if (y < trench.depth) expect(Math.abs(x)).toBeLessThan(trench.halfWidth);
    }
  });

  it('sends every kind of shot: past the camera, onto the walls and the floor, and overhead', () => {
    const shots = volley(11);
    const kinds = new Set(shots.map(({ shot }) => shot.kind));
    expect(kinds).toEqual(new Set(['pass', 'hit', 'over']));

    for (const { shot, camera } of shots) {
      const [x, y, z] = shot.to;
      if (shot.kind === 'pass') {
        expect(Math.abs(x - camera[0])).toBeGreaterThan(1.2);
        expect(Math.sign(x - camera[0])).toBe(shot.side);
        expect(Math.abs(x)).toBeLessThan(trench.halfWidth);
        expect(z).toBeLessThanOrEqual(camera[2]);
      }
      if (shot.kind === 'hit') {
        const onWall = Math.abs(Math.abs(x) - trench.halfWidth) < 1;
        expect(onWall || y < 0.5).toBe(true);
        expect(z).toBeLessThan(camera[2] - 5);
        expect(z).toBeGreaterThan(shot.from[2]);
      }
      if (shot.kind === 'over') {
        expect(shot.from[1]).toBeGreaterThan(trench.depth);
        expect(y).toBeGreaterThan(trench.depth);
        expect(Math.sign(x)).toBe(-Math.sign(shot.from[0]));
      }
    }
  });

  it('lets the emplacements fire from their own muzzles, at the camera and never overhead', () => {
    const random = seededRandom(3);
    for (const emplacement of emplacements) {
      for (const muzzle of emplacement.muzzles) {
        const shot = planShot(random, [0, 2, 40 - emplacement.distance], 30, muzzle);
        expect(shot.from).toEqual(muzzle);
        expect(shot.kind).not.toBe('over');
      }
    }
  });
});
