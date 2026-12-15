import { BufferAttribute, BufferGeometry, Color } from 'three';
import type { Shape } from './shape';

export type ShapeColors = { hull: string; edge: string; lamp: string; hot: string };

export type Drawn = { faces: BufferGeometry; edges: BufferGeometry; lights: BufferGeometry };

const tinted = (values: readonly number[], color: Color) => {
  const out = new Float32Array(values.length * 3);
  for (let index = 0; index < values.length; index += 1) {
    const value = values[index] ?? 0;
    out[index * 3] = color.r * value;
    out[index * 3 + 1] = color.g * value;
    out[index * 3 + 2] = color.b * value;
  }
  return out;
};

// Turns a shape into the three geometries it is drawn with: the faces in the hull colour, shaded by
// the way they face, the edges in the edge colour, brightened by their glow, and the lights.
export const drawShape = (shape: Shape, colors: ShapeColors): Drawn => {
  const faces = new BufferGeometry();
  faces.setAttribute('position', new BufferAttribute(new Float32Array(shape.faces), 3));
  faces.setAttribute('color', new BufferAttribute(tinted(shape.shades, new Color(colors.hull)), 3));

  const edges = new BufferGeometry();
  edges.setAttribute('position', new BufferAttribute(new Float32Array(shape.edges), 3));
  edges.setAttribute('color', new BufferAttribute(tinted(shape.glows, new Color(colors.edge)), 3));

  const lamp = new Color(colors.lamp);
  const hot = new Color(colors.hot);
  const lights = new BufferGeometry();
  lights.setAttribute('position', new BufferAttribute(new Float32Array(shape.lights), 3));
  lights.setAttribute('size', new BufferAttribute(new Float32Array(shape.lightSizes), 1));
  lights.setAttribute(
    'strength',
    new BufferAttribute(new Float32Array(shape.lightSizes.length).fill(1.4), 1),
  );
  const tints = new Float32Array(shape.lightTints.length * 3);
  shape.lightTints.forEach((tint, index) => {
    const color = lamp.clone().lerp(hot, tint);
    tints.set([color.r, color.g, color.b], index * 3);
  });
  lights.setAttribute('color', new BufferAttribute(tints, 3));

  return { faces, edges, lights };
};
