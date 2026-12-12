import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { DoubleSide, LineBasicMaterial, MeshBasicMaterial, type Group } from 'three';
import { drawShape, type ShapeColors } from './utils/drawn';
import type { FlightState } from './utils/flight';
import { glowPoints } from './utils/glow';
import { modulesAround, trench, variantOf, type TrenchModule } from './utils/trench';

type TrenchProps = {
  modules: readonly TrenchModule[];
  flightRef: RefObject<FlightState>;
  slots: number;
  colors: ShapeColors;
};

// The trench itself: a handful of slots, each showing the module that belongs at its place down
// the run. Moving forward only moves the slots and swaps which variant each one shows.
export const Trench = ({ modules, flightRef, slots, colors }: TrenchProps) => {
  const drawn = useMemo(
    () => modules.map((module) => drawShape(module.shape, colors)),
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
