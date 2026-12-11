import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { EdgesGeometry, OctahedronGeometry, type Group } from 'three';
import { Lines } from '../shared/Lines';
import { globeSegments, placeGlobe, ringSegments } from './utils/geometry';
import type { Palette } from '../shared/palette';

type PlanetProps = { palette: Palette; steps: number };

const coreEdges = () => {
  const solid = new OctahedronGeometry(0.3);
  const edges = new EdgesGeometry(solid);
  const points = edges.getAttribute('position').array as Float32Array;
  solid.dispose();
  edges.dispose();
  return points;
};

export const Planet = ({ palette, steps }: PlanetProps) => {
  const globe = useRef<Group>(null);
  const core = useRef<Group>(null);
  const viewport = useThree((state) => state.viewport);
  const place = placeGlobe(viewport.width, viewport.height);

  const grid = useMemo(() => globeSegments(9, 7, steps), [steps]);
  const equator = useMemo(() => ringSegments(1.002, steps), [steps]);
  const orbit = useMemo(() => ringSegments(1.36, steps), [steps]);
  const edges = useMemo(() => coreEdges(), []);

  useFrame((_, delta) => {
    // A resumed loop reports the whole pause as one delta, which would make the globe jump.
    const elapsed = Math.min(delta, 0.05);
    if (globe.current) globe.current.rotation.y += elapsed * 0.06;
    if (core.current) core.current.rotation.y -= elapsed * 0.35;
  });

  return (
    <group position={[place.x, place.y, 0]} scale={place.radius} rotation={[0.32, 0, -0.2]}>
      <group ref={globe}>
        <Lines points={grid} color={palette.line} opacity={0.65} />
        <Lines points={equator} color={palette.accent} opacity={0.9} />
      </group>
      <group rotation={[0.22, 0, 0.12]}>
        <Lines points={orbit} color={palette.line} opacity={0.55} />
      </group>
      <group ref={core}>
        <Lines points={edges} color={palette.accent} opacity={0.8} />
      </group>
    </group>
  );
};
