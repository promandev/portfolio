import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { DoubleSide, LineBasicMaterial, MeshBasicMaterial } from 'three';
import { drawShape, type ShapeColors } from './utils/drawn';
import { glowPoints } from './utils/glow';
import { emplacements } from './utils/turrets';

type TurretsProps = {
  colors: ShapeColors;
};

// The two emplacements on the rim. They take their part in the battle with the bolts, which fire
// from their muzzles as the camera flies towards them.
export const Turrets = ({ colors }: TurretsProps) => {
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  const drawn = useMemo(
    () => emplacements.map((emplacement) => drawShape(emplacement.shape, colors)),
    [colors],
  );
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
      lamp: glowPoints([36, 132], size.height * dpr),
    }),
    [size.height, dpr],
  );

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
      for (const material of Object.values(materials)) material.dispose();
    },
    [materials],
  );

  return emplacements.map((emplacement, index) => {
    const set = drawn[index];
    if (!set) return null;
    return (
      <group key={emplacement.distance} position={[0, 0, -emplacement.distance]}>
        <mesh geometry={set.faces} material={materials.hull} />
        <lineSegments geometry={set.edges} material={materials.edge} />
        <points geometry={set.lights} material={materials.lamp} frustumCulled={false} />
      </group>
    );
  });
};
