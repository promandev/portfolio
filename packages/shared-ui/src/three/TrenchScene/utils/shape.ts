export type Point = readonly [number, number, number];

// Plain arrays that a module is drawn from: solid faces that hide what is behind them, the edges
// drawn over those faces, and the small lights. Brightness is a number from 0 to 1; the scene turns
// it into colour with the palette, so the shapes stay pure data and can be tested without a GPU.
export type Shape = {
  faces: number[];
  shades: number[];
  edges: number[];
  glows: number[];
  lights: number[];
  lightSizes: number[];
  lightTints: number[];
};

export const createShape = (): Shape => ({
  faces: [],
  shades: [],
  edges: [],
  glows: [],
  lights: [],
  lightSizes: [],
  lightTints: [],
});

// How light each face is by the way it faces: tops catch the most, the faces turned towards the
// camera (+z, as it flies towards -z) come next and undersides stay dark. It reads as volume
// without a single light in the scene.
const shade = { top: 1.35, bottom: 0.45, front: 1.15, back: 0.5, side: 0.9 } as const;

const quad = (shape: Shape, corners: readonly [Point, Point, Point, Point], light: number) => {
  const [a, b, c, d] = corners;
  for (const corner of [a, b, c, a, c, d]) {
    shape.faces.push(...corner);
    shape.shades.push(light);
  }
};

const line = (shape: Shape, from: Point, to: Point, glow: number) => {
  shape.edges.push(...from, ...to);
  shape.glows.push(glow, glow);
};

// A box between two opposite corners, in any order. Each face is wound counter-clockwise as seen
// from outside, and every one of its twelve edges is drawn with the same glow.
export const box = (shape: Shape, from: Point, to: Point, glow: number) => {
  const [x0, x1] = [Math.min(from[0], to[0]), Math.max(from[0], to[0])];
  const [y0, y1] = [Math.min(from[1], to[1]), Math.max(from[1], to[1])];
  const [z0, z1] = [Math.min(from[2], to[2]), Math.max(from[2], to[2])];

  quad(
    shape,
    [
      [x1, y0, z1],
      [x1, y0, z0],
      [x1, y1, z0],
      [x1, y1, z1],
    ],
    shade.side,
  );
  quad(
    shape,
    [
      [x0, y0, z0],
      [x0, y0, z1],
      [x0, y1, z1],
      [x0, y1, z0],
    ],
    shade.side,
  );
  quad(
    shape,
    [
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    shade.top,
  );
  quad(
    shape,
    [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y0, z1],
      [x0, y0, z1],
    ],
    shade.bottom,
  );
  quad(
    shape,
    [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z1],
    ],
    shade.front,
  );
  quad(
    shape,
    [
      [x1, y0, z0],
      [x0, y0, z0],
      [x0, y1, z0],
      [x1, y1, z0],
    ],
    shade.back,
  );

  for (const [y, z] of [
    [y0, z0],
    [y0, z1],
    [y1, z0],
    [y1, z1],
  ] as const) {
    line(shape, [x0, y, z], [x1, y, z], glow);
  }
  for (const [x, z] of [
    [x0, z0],
    [x0, z1],
    [x1, z0],
    [x1, z1],
  ] as const) {
    line(shape, [x, y0, z], [x, y1, z], glow);
  }
  for (const [x, y] of [
    [x0, y0],
    [x0, y1],
    [x1, y0],
    [x1, y1],
  ] as const) {
    line(shape, [x, y, z0], [x, y, z1], glow);
  }
};

// A point of light. The tint runs from 0, the warm amber of the trench, to 1, almost white.
export const light = (shape: Shape, at: Point, size: number, tint: number) => {
  shape.lights.push(...at);
  shape.lightSizes.push(size);
  shape.lightTints.push(tint);
};
