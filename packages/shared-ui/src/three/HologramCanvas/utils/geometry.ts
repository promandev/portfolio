import { seededRandom } from '../../../utils/random';

type Point = [number, number, number];

const starBox = { width: 48, height: 30, near: -2, depth: 18 };

export const starPositions = (count: number, seed: number) => {
  const random = seededRandom(seed);
  const positions = new Float32Array(count * 3);

  for (let index = 0; index < count; index += 1) {
    positions.set(
      [
        (random() - 0.5) * starBox.width,
        (random() - 0.5) * starBox.height,
        starBox.near - random() * starBox.depth,
      ],
      index * 3,
    );
  }

  return positions;
};

const closedLoop = (steps: number, pointAt: (angle: number) => Point) =>
  Array.from({ length: steps }, (_, step) => [
    ...pointAt((step / steps) * Math.PI * 2),
    ...pointAt(((step + 1) / steps) * Math.PI * 2),
  ]).flat();

export const ringSegments = (radius: number, steps: number, height = 0) =>
  new Float32Array(
    closedLoop(steps, (angle) => [radius * Math.cos(angle), height, radius * Math.sin(angle)]),
  );

// Latitude and longitude lines of a sphere of radius 1, as pairs of points for line segments.
export const globeSegments = (meridians: number, parallels: number, steps: number) => {
  const longitudes = Array.from({ length: meridians }, (_, meridian) => {
    const turn = (meridian / meridians) * Math.PI;
    return closedLoop(steps, (angle) => [
      Math.sin(angle) * Math.cos(turn),
      Math.cos(angle),
      Math.sin(angle) * Math.sin(turn),
    ]);
  });
  const latitudes = Array.from({ length: parallels }, (_, parallel) => {
    const tilt = ((parallel + 1) / (parallels + 1)) * Math.PI;
    return Array.from(ringSegments(Math.sin(tilt), steps, Math.cos(tilt)));
  });

  return new Float32Array([...longitudes, ...latitudes].flat());
};

// Keeps the globe to the right of the text on wide screens and low in the corner on tall ones.
export const placeGlobe = (width: number, height: number) =>
  width >= height
    ? { x: width * 0.22, y: -height * 0.08, radius: Math.min(height * 0.4, width * 0.28) }
    : { x: width * 0.3, y: -height * 0.22, radius: width * 0.55 };
