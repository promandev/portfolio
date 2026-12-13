import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import { stationParts, toSegments } from '../../utils/station';
import { Lines } from '../shared/Lines';
import { placeGlobe, ringSegments } from './utils/geometry';
import type { Palette } from '../shared/palette';

type PlanetProps = { palette: Palette; steps: number };

export const Planet = ({ palette, steps }: PlanetProps) => {
  const globe = useRef<Group>(null);
  const core = useRef<Group>(null);
  const viewport = useThree((state) => state.viewport);
  const place = placeGlobe(viewport.width, viewport.height);

  const parts = useMemo(() => {
    const lines = stationParts(steps);
    return {
      grid: toSegments(lines.grid),
      trench: toSegments(lines.trench),
      rim: toSegments(lines.rim),
      bowl: toSegments(lines.bowl),
      shaft: toSegments(lines.shaft),
      axis: toSegments(lines.axis),
      core: toSegments(lines.core),
    };
  }, [steps]);
  const orbit = useMemo(() => ringSegments(1.36, steps), [steps]);

  useFrame((_, delta) => {
    // A resumed loop reports the whole pause as one delta, which would make the globe jump.
    const elapsed = Math.min(delta, 0.05);
    if (globe.current) globe.current.rotation.y += elapsed * 0.06;
    if (core.current) core.current.rotation.y -= elapsed * 0.35;
  });

  return (
    <group position={[place.x, place.y, 0]} scale={place.radius} rotation={[0.32, 0, -0.2]}>
      <group ref={globe}>
        <Lines points={parts.grid} color={palette.line} opacity={0.65} />
        <Lines points={parts.trench} color={palette.accent} opacity={0.85} />
        <Lines points={parts.rim} color={palette.accent} opacity={0.95} />
        <Lines points={parts.bowl} color={palette.accent} opacity={0.5} />
        <Lines points={parts.shaft} color={palette.accent} opacity={0.75} />
        <Lines points={parts.axis} color={palette.line} opacity={0.5} />
      </group>
      <group rotation={[0.22, 0, 0.12]}>
        <Lines points={orbit} color={palette.line} opacity={0.55} />
      </group>
      <group ref={core}>
        <Lines points={parts.core} color={palette.accent} opacity={0.8} />
      </group>
    </group>
  );
};
