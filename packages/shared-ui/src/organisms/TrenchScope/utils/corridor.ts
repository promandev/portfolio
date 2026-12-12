// The scope draws the whole trench as seen from its mouth, in its own small units: the walls are
// one unit from the middle and 1.6 deep, and the eye sits a little above half that depth. The
// picture stays still; only the marker moves, an upright line through each wall that travels from
// the mouth, where the trench is widest, to the end wall in the middle as the page scrolls. It moves
// the same distance across the scope for every stretch of the run, so it never seems to stall
// near the end.
export const scope = {
  width: 240,
  height: 104,
  horizon: 38,
  focal: 58,
  eye: 0.95,
  wall: 1,
  depth: 1.6,
  // Where the long edges start, out of sight in front of the eye.
  near: 0.32,
  // How far each wall is from the middle of the scope at the mouth and at the end wall.
  widest: 106,
  narrowest: 14,
  // The ribs across the trench split it into this many stretches.
  stretches: 8,
  run: 640,
} as const;

export type Point = readonly [number, number];
export type Line = readonly [Point, Point];

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const project = (x: number, y: number, z: number): Point => [
  scope.width / 2 + (scope.focal * x) / z,
  scope.horizon + (scope.focal * (scope.eye - y)) / z,
];

// How deep a point of the run is, from 0 at the mouth to 1 at the end wall.
const depthAt = (progress: number) =>
  (scope.focal * scope.wall) / (scope.widest + (scope.narrowest - scope.widest) * clamp(progress));

// A cross-section of the trench at depth z: up the left wall, across the floor, up the right wall.
const frameAt = (z: number): Point[] => [
  project(-scope.wall, scope.depth, z),
  project(-scope.wall, 0, z),
  project(scope.wall, 0, z),
  project(scope.wall, scope.depth, z),
];

const endDepth = depthAt(1);
const corner = project(-scope.wall, scope.depth, endDepth);
const opposite = project(scope.wall, 0, endDepth);
const endWall: Point[] = [corner, [opposite[0], corner[1]], opposite, [corner[0], opposite[1]]];

// The still picture: the ribs between the mouth and the end wall, nearest first, the four long
// edges and the end wall with the target in its middle.
export const trench = {
  frames: Array.from({ length: scope.stretches - 1 }, (_, index) =>
    frameAt(depthAt((index + 1) / scope.stretches)),
  ),
  edges: [-1, 1].flatMap((side) =>
    [0, scope.depth].map((y): Line => [
      project(side * scope.wall, y, scope.near),
      project(side * scope.wall, y, endDepth),
    ]),
  ),
  end: {
    points: endWall,
    centre: project(0, scope.depth * 0.5, endDepth),
  },
};

// Where the visitor is: an upright line through the left wall and one through the right, at the
// depth the progress has reached. They cross the whole height of the scope rather than the height
// of the wall, so the deeper they go, the further they stand out above and below it; all the scope
// needs from here is how far across it each line stands, from 0 at its left edge to 1 at its right.
export const markerAt = (progress: number): readonly [number, number] => {
  const depth = depthAt(progress);
  const across = (side: number) => project(side * scope.wall, 0, depth)[0] / scope.width;
  return [across(-1), across(1)];
};

// What is left to fly, in the same units as the run, for the range counter.
export const rangeLeft = (progress: number) => Math.round((1 - clamp(progress)) * scope.run);

export const pointsOf = (points: readonly Point[]) =>
  points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
