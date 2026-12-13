// A battle station drawn in lines on a sphere of radius 1. The y axis is the one it spins on, and
// +z faces the viewer before it turns.

export type Point = readonly [number, number, number];
export type Polyline = Point[];

export type StationParts = {
  grid: Polyline[];
  trench: Polyline[];
  rim: Polyline[];
  bowl: Polyline[];
  shaft: Polyline[];
  axis: Polyline[];
  core: Polyline[];
};

const turn = Math.PI * 2;

// The dish sits in the northern half, right of the centre: the plates of text cover the left half of
// the globe on wide screens, and the spin carries it on towards the right edge.
export const stationLayout = {
  meridians: 32,
  latitudes: [-67.5, -45, -22.5, 22.5, 45, 67.5],
  trenchHalfWidth: 0.022,
  dish: { latitude: 0.48, longitude: 0.2, radius: 0.3, depth: 0.11, lip: 0.035, spokes: 8 },
  shaftWidth: 0.026,
  coreSize: 0.17,
} as const;

const scaled = (point: Point, by: number): Point => [point[0] * by, point[1] * by, point[2] * by];

const sum = (...points: Point[]): Point => [
  points.reduce((total, point) => total + point[0], 0),
  points.reduce((total, point) => total + point[1], 0),
  points.reduce((total, point) => total + point[2], 0),
];

const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const between = (a: Point, b: Point, at: number) => sum(scaled(a, 1 - at), scaled(b, at));

const radians = (degrees: number) => (degrees * Math.PI) / 180;

// A frame on the dish: its axis and two directions across it.
const dishFrame = () => {
  const { latitude, longitude } = stationLayout.dish;
  const axis: Point = [
    Math.cos(latitude) * Math.sin(longitude),
    Math.sin(latitude),
    Math.cos(latitude) * Math.cos(longitude),
  ];
  const east: Point = [Math.cos(longitude), 0, -Math.sin(longitude)];
  const north: Point = [
    -Math.sin(latitude) * Math.sin(longitude),
    Math.cos(latitude),
    -Math.sin(latitude) * Math.cos(longitude),
  ];
  return { axis, east, north };
};

type Frame = ReturnType<typeof dishFrame>;

const across = (frame: Frame, angle: number, distance: number) =>
  sum(
    scaled(frame.east, Math.cos(angle) * distance),
    scaled(frame.north, Math.sin(angle) * distance),
  );

const loopAround = (frame: Frame, centre: number, radius: number, steps: number): Polyline =>
  Array.from({ length: steps + 1 }, (_, step) =>
    sum(scaled(frame.axis, centre), across(frame, (step / steps) * turn, radius)),
  );

// The bowl is a paraboloid sunk into the sphere; `reach` goes from its centre (0) to the rim (1).
const bowlPoint = (frame: Frame, angle: number, reach: number) => {
  const { radius, depth } = stationLayout.dish;
  const centre = Math.cos(radius) - depth * (1 - reach * reach);
  return sum(scaled(frame.axis, centre), across(frame, angle, reach * Math.sin(radius)));
};

// Keeps the parts of a line that run outside the cone around `axis`, cut exactly at its edge.
const outsideCone = (line: Polyline, axis: Point, limit: number): Polyline[] => {
  const runs: Polyline[] = [];
  let run: Polyline = [];

  line.forEach((point, index) => {
    const inside = dot(point, axis) > limit;
    const previous = line[index - 1];
    if (previous) {
      const wasInside = dot(previous, axis) > limit;
      if (inside !== wasInside) {
        const from = dot(previous, axis);
        const edge = between(previous, point, (from - limit) / (from - dot(point, axis)));
        if (inside) {
          run.push(edge);
          runs.push(run);
          run = [];
        } else {
          run = [edge];
        }
      }
    }
    if (!inside) run.push(point);
  });

  if (run.length > 1) runs.push(run);
  return runs.filter((part) => part.length > 1);
};

const meridian = (longitude: number, steps: number): Polyline =>
  Array.from({ length: steps + 1 }, (_, step) => {
    const angle = (step / steps) * Math.PI;
    return [
      Math.sin(angle) * Math.sin(longitude),
      Math.cos(angle),
      Math.sin(angle) * Math.cos(longitude),
    ];
  });

const parallel = (height: number, steps: number): Polyline => {
  const radius = Math.sqrt(1 - height * height);
  return Array.from({ length: steps + 1 }, (_, step) => {
    const angle = (step / steps) * turn;
    return [radius * Math.sin(angle), height, radius * Math.cos(angle)];
  });
};

const octahedron = (size: number): Polyline[] => {
  const corners: Point[] = [
    [size, 0, 0],
    [-size, 0, 0],
    [0, size, 0],
    [0, -size, 0],
    [0, 0, size],
    [0, 0, -size],
  ];
  return corners.flatMap((corner, index) =>
    corners
      .slice(index + 1)
      .filter((other) => dot(corner, other) === 0)
      .map((other): Polyline => [corner, other]),
  );
};

// `steps` is the number of segments in a full circle; the dish and the core use fewer.
export const stationParts = (steps: number): StationParts => {
  const { dish, meridians, latitudes, trenchHalfWidth, shaftWidth, coreSize } = stationLayout;
  const frame = dishFrame();
  const cut = Math.cos(dish.radius + dish.lip);
  const dishSteps = Math.max(24, Math.round(steps * 0.75));

  const lines = [
    ...Array.from({ length: meridians }, (_, index) =>
      meridian((index / meridians) * turn, steps / 2),
    ),
    ...latitudes.map((latitude) => parallel(Math.sin(radians(latitude)), steps)),
  ];

  const bottom = scaled(frame.axis, Math.cos(dish.radius) - dish.depth);
  const top = scaled(frame.axis, coreSize * 1.15);
  const collars = [0.2, 0.4, 0.6, 0.8].map((at) =>
    loopAround(frame, dot(between(bottom, top, at), frame.axis), shaftWidth * 1.8, 12),
  );
  const rails = [0, 1, 2, 3].map((side): Polyline => {
    const offset = across(frame, (side / 4) * turn, shaftWidth);
    return [sum(bottom, offset), sum(top, offset)];
  });

  return {
    grid: lines.flatMap((line) => outsideCone(line, frame.axis, cut)),
    trench: [parallel(trenchHalfWidth, steps), parallel(-trenchHalfWidth, steps)],
    rim: [
      loopAround(frame, Math.cos(dish.radius), Math.sin(dish.radius), dishSteps),
      loopAround(
        frame,
        Math.cos(dish.radius + dish.lip),
        Math.sin(dish.radius + dish.lip),
        dishSteps,
      ),
    ],
    bowl: [
      ...[0.72, 0.45, 0.2, 0.07].map((reach) =>
        Array.from({ length: dishSteps + 1 }, (_, step) =>
          bowlPoint(frame, (step / dishSteps) * turn, reach),
        ),
      ),
      ...Array.from({ length: dish.spokes }, (_, spoke) => {
        const angle = ((spoke + 0.5) / dish.spokes) * turn;
        return Array.from({ length: 9 }, (_, step) => bowlPoint(frame, angle, 0.2 + step * 0.1));
      }),
    ],
    shaft: [...rails, ...collars],
    axis: [
      [
        [0, 1, 0],
        [0, coreSize * 1.3, 0],
      ],
      [
        [0, -1, 0],
        [0, -coreSize * 1.3, 0],
      ],
    ],
    core: octahedron(coreSize),
  };
};

// Pairs of points, one pair for each straight piece, as line segments want them.
export const toSegments = (lines: Polyline[]) =>
  new Float32Array(
    lines.flatMap((line) =>
      line.slice(1).flatMap((point, index) => [...(line[index] ?? point), ...point]),
    ),
  );
