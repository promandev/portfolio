import { describe, expect, it } from 'vitest';
import { cameraPose, viewLift } from './utils/path';
import { targetDepth, targetSegments, trench, trenchSegments } from './utils/trench';

const distance = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(...a.map((value, index) => value - (b[index] ?? 0)));

describe('cameraPose', () => {
  it('puts the camera and its target in different places at the start and at the end', () => {
    const start = cameraPose(0);
    const end = cameraPose(1);

    expect(distance(start.position, end.position)).toBeGreaterThan(trench.length / 2);
    expect(distance(start.lookAt, end.lookAt)).toBeGreaterThan(trench.length / 2);
  });

  it('always looks down the trench', () => {
    for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
      const pose = cameraPose(progress);
      expect(pose.lookAt[2]).toBeLessThan(pose.position[2]);
    }
  });

  it('keeps out of range progress inside the trench', () => {
    expect(cameraPose(-3)).toEqual(cameraPose(0));
    expect(cameraPose(7)).toEqual(cameraPose(1));
  });

  it('stays short of the end wall', () => {
    expect(Math.abs(cameraPose(1).position[2])).toBeLessThan(targetDepth);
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

describe('trenchSegments', () => {
  const points = trenchSegments();

  it('is the same trench every time', () => {
    expect(Array.from(trenchSegments())).toEqual(Array.from(points));
  });

  it('is made of whole segments inside the walls, the floor and the length of the trench', () => {
    expect(points.length % 6).toBe(0);
    for (let index = 0; index < points.length; index += 3) {
      const [x = 0, y = 0, z = 0] = points.slice(index, index + 3);
      expect(Math.abs(x)).toBeLessThanOrEqual(trench.halfWidth + 0.5);
      expect(y).toBeGreaterThanOrEqual(trench.floor - 0.001);
      expect(y).toBeLessThanOrEqual(trench.top + 0.3);
      expect(z).toBeLessThanOrEqual(0);
      expect(z).toBeGreaterThanOrEqual(-trench.length - 0.001);
    }
  });

  it('stays light enough to draw as a single object', () => {
    expect(points.length / 6).toBeLessThan(2500);
  });
});

describe('targetSegments', () => {
  it('is drawn flat around its own centre', () => {
    const points = targetSegments();
    expect(points.length % 6).toBe(0);
    for (let index = 2; index < points.length; index += 3) expect(points[index]).toBe(0);
  });
});
