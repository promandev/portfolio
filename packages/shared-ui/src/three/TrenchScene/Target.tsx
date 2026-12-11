import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { MathUtils, type Group } from 'three';
import type { Journey } from '../../utils/journey';
import { Lines } from '../shared/Lines';
import { targetDepth, targetSegments } from './utils/trench';

type TargetProps = { journey: Journey; color: string };

const wide = 1.35;

// The mark at the end of the trench. It closes in on the lock when the visitor reaches the end.
export const Target = ({ journey, color }: TargetProps) => {
  const group = useRef<Group>(null);
  const points = useMemo(() => targetSegments(), []);

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;

    const goal = journey.isLocked() ? 1 : wide;
    const scale = MathUtils.damp(node.scale.x, goal, 5, Math.min(delta, 0.1));
    node.scale.setScalar(Math.abs(scale - goal) < 0.002 ? goal : scale);
    if (node.scale.x !== goal) state.invalidate();
  });

  return (
    <group ref={group} position={[0, 0.2, -targetDepth]} scale={wide}>
      <Lines points={points} color={color} opacity={0.95} />
    </group>
  );
};
