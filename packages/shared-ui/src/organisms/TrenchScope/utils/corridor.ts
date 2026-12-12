// The scope draws the trench as seen from inside it, in its own small units: the walls are one
// unit from the middle and 1.6 deep, the eye sits a little above half that depth, and markers
// stand every `spacing` units of the run. The markers come towards the eye as the page scrolls and
// the end wall waits at the far end.
export const scope = {
  width: 240,
  height: 104,
  horizon: 38,
  focal: 58,
  eye: 0.95,
  wall: 1,
  depth: 1.6,
  near: 0.32,
  // How far the eye is from the marker it has just reached, in marker gaps.
  lead: 0.55,
  run: 640,
  end: 666,
  spacing: 80,
} as const;

export type Point = readonly [number, number];

const project = (x: number, y: number, z: number): Point => [
  scope.width / 2 + (scope.focal * x) / z,
  scope.horizon + (scope.focal * (scope.eye - y)) / z,
];

const depthOf = (distance: number, at: number) => scope.lead + (at - distance) / scope.spacing;

// A cross-section of the trench at depth z: up the left wall, across the floor, up the right wall.
const frameAt = (z: number): Point[] => [
  project(-scope.wall, scope.depth, z),
  project(-scope.wall, 0, z),
  project(scope.wall, 0, z),
  project(scope.wall, scope.depth, z),
];

const wallBetween = (side: number, from: number, to: number): Point[] => [
  project(side * scope.wall, scope.depth, from),
  project(side * scope.wall, scope.depth, to),
  project(side * scope.wall, 0, to),
  project(side * scope.wall, 0, from),
];

export type Corridor = {
  // The markers still ahead, nearest first, each with its depth so it can fade with distance.
  frames: { points: Point[]; depth: number }[];
  // The stretch of wall between the eye and the next marker: where the visitor is now.
  here: { left: Point[]; right: Point[] };
  // The four long edges of the trench, from the eye to the end wall.
  edges: [Point, Point][];
  end: { points: Point[]; centre: Point; size: number };
};

// Everything the scope draws for a given progress, from 0 at the top of the page to 1 at the end.
export const corridor = (progress: number): Corridor => {
  const distance = Math.min(1, Math.max(0, progress)) * scope.run;
  const endDepth = depthOf(distance, scope.end);

  const frames: Corridor['frames'] = [];
  const markers = Math.floor(scope.run / scope.spacing);
  for (let marker = 1; marker <= markers; marker += 1) {
    const depth = depthOf(distance, marker * scope.spacing);
    if (depth > scope.lead) frames.push({ points: frameAt(depth), depth });
  }
  const next = frames[0]?.depth ?? endDepth;

  const edges: [Point, Point][] = [];
  for (const side of [-1, 1]) {
    for (const y of [0, scope.depth]) {
      edges.push([
        project(side * scope.wall, y, scope.near),
        project(side * scope.wall, y, endDepth),
      ]);
    }
  }

  const corner = project(-scope.wall, scope.depth, endDepth);
  const opposite = project(scope.wall, 0, endDepth);
  return {
    frames,
    here: { left: wallBetween(-1, scope.near, next), right: wallBetween(1, scope.near, next) },
    edges,
    end: {
      points: [corner, [opposite[0], corner[1]], opposite, [corner[0], opposite[1]]],
      centre: project(0, scope.depth * 0.5, endDepth),
      size: (opposite[0] - corner[0]) / 2,
    },
  };
};

// What is left to fly, in the same units as the run, for the range counter.
export const rangeLeft = (progress: number) =>
  Math.round((1 - Math.min(1, Math.max(0, progress))) * scope.run);

export const pointsOf = (points: readonly Point[]) =>
  points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
