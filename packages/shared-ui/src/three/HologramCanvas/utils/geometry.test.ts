import { describe, expect, it } from 'vitest';
import { placeGlobe, starPositions } from './geometry';

const points = (values: Float32Array) =>
  Array.from({ length: values.length / 3 }, (_, index) => values.slice(index * 3, index * 3 + 3));

describe('starPositions', () => {
  it('places the same stars every time, behind the globe', () => {
    const stars = starPositions(50, 7);

    expect(stars).toEqual(starPositions(50, 7));
    for (const [, , depth] of points(stars)) expect(depth).toBeLessThanOrEqual(-2);
  });
});

describe('placeGlobe', () => {
  it('moves the globe to the right on wide screens and lower on tall ones', () => {
    const wide = placeGlobe(16, 9);
    const tall = placeGlobe(4, 9);

    expect(wide.x).toBeGreaterThan(0);
    expect(tall.y).toBeLessThan(wide.y);
  });
});
