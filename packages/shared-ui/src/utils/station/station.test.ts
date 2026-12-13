import { describe, expect, it } from 'vitest';
import { stationLayout, stationParts, toSegments, type Point } from './station';

const { latitude, longitude, radius, lip } = stationLayout.dish;
const dishAxis: Point = [
  Math.cos(latitude) * Math.sin(longitude),
  Math.sin(latitude),
  Math.cos(latitude) * Math.cos(longitude),
];
const towardDish = (point: Point) =>
  point[0] * dishAxis[0] + point[1] * dishAxis[1] + point[2] * dishAxis[2];

describe('stationParts', () => {
  const parts = stationParts(64);

  it('leaves the dish clear of the grid', () => {
    const limit = Math.cos(radius + lip) + 1e-6;
    for (const line of parts.grid) {
      for (const point of line) expect(towardDish(point)).toBeLessThanOrEqual(limit);
    }
  });

  it('draws the grid on the sphere, cut where it meets the dish', () => {
    for (const line of parts.grid) {
      for (const point of line) expect(Math.hypot(...point)).toBeGreaterThan(0.99);
    }
  });

  it('draws more meridians than parallels, cut where they cross the dish', () => {
    const fullLines = stationLayout.meridians + stationLayout.latitudes.length;
    expect(parts.grid.length).toBeGreaterThan(fullLines);
  });

  it('runs the shaft from the bottom of the dish down to the core', () => {
    const ends = parts.shaft
      .slice(0, 4)
      .flatMap((rail) => rail.map((point) => Math.hypot(...point)));
    const lengths = ends.map((value) => Number(value.toFixed(2)));
    expect(Math.max(...lengths)).toBeLessThan(Math.cos(radius));
    expect(Math.min(...lengths)).toBeLessThan(stationLayout.coreSize * 1.3);
  });

  it('keeps the core small, inside the sphere', () => {
    for (const edge of parts.core) {
      for (const point of edge) expect(Math.hypot(...point)).toBeLessThanOrEqual(0.2);
    }
    expect(parts.core).toHaveLength(12);
  });
});

describe('toSegments', () => {
  it('turns each straight piece of a line into one pair of points', () => {
    const segments = toSegments([
      [
        [0, 0, 0],
        [1, 0, 0],
        [1, 1, 0],
      ],
    ]);
    expect(Array.from(segments)).toEqual([0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0]);
  });
});
