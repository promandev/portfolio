import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  LineBasicMaterial,
  MeshBasicMaterial,
  type Group,
} from 'three';
import type { FlightState } from './utils/flight';
import { glowPoints } from './utils/glow';
import type { Shape } from './utils/shape';
import { modulesAround, trench, variantOf, type TrenchModule } from './utils/trench';

type TrenchProps = {
  modules: readonly TrenchModule[];
  flightRef: RefObject<FlightState>;
  slots: number;
  colors: { hull: string; edge: string; lamp: string; hot: string };
};

type Drawn = { faces: BufferGeometry; edges: BufferGeometry; lights: BufferGeometry };

const tinted = (values: readonly number[], color: Color) => {
  const out = new Float32Array(values.length * 3);
  values.forEach((value, index) => {
    out.set([color.r * value, color.g * value, color.b * value], index * 3);
  });
  return out;
};

const geometries = (shape: Shape, colors: TrenchProps['colors']): Drawn => {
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

// The trench itself: a handful of slots, each showing the module that belongs at its place down
// the run. Moving forward only moves the slots and swaps which variant each one shows.
export const Trench = ({ modules, flightRef, slots, colors }: TrenchProps) => {
  const drawn = useMemo(
    () => modules.map((module) => geometries(module.shape, colors)),
    [modules, colors],
  );
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);
  const materials = useMemo(
    () => ({
      hull: new MeshBasicMaterial({
        vertexColors: true,
        side: DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
      edge: new LineBasicMaterial({ vertexColors: true }),
      lamp: glowPoints([trench.module * 0.6, trench.module * 2.2], size.height * dpr),
    }),
    [size.height, dpr],
  );
  const groups = useRef<(Group | null)[]>([]);

  useEffect(
    () => () => {
      for (const set of drawn) {
        set.faces.dispose();
        set.edges.dispose();
        set.lights.dispose();
      }
    },
    [drawn],
  );
  useEffect(
    () => () => {
      materials.hull.dispose();
      materials.edge.dispose();
      materials.lamp.dispose();
    },
    [materials],
  );

  useFrame(() => {
    const shown = modulesAround(flightRef.current.distance, slots);
    groups.current.forEach((group, index) => {
      if (!group) return;
      const slot = Math.floor(index / drawn.length);
      const variant = index % drawn.length;
      const place = shown[slot];
      group.visible = place !== undefined && variantOf(place) === variant;
      if (place !== undefined) group.position.z = -place * trench.module;
    });
  });

  return Array.from({ length: slots }, (_, slot) =>
    drawn.map((set, variant) => (
      <group
        key={`${String(slot)}-${String(variant)}`}
        ref={(node) => {
          groups.current[slot * drawn.length + variant] = node;
        }}
        visible={false}
      >
        <mesh geometry={set.faces} material={materials.hull} frustumCulled={false} />
        <lineSegments geometry={set.edges} material={materials.edge} frustumCulled={false} />
        <points geometry={set.lights} material={materials.lamp} frustumCulled={false} />
      </group>
    )),
  );
};
