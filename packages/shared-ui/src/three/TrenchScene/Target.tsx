import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { MathUtils, type Group } from 'three';
import type { Journey } from '../../utils/journey';
import { Lines } from '../shared/Lines';
import { targetDepth, targetSegments } from './utils/trench';

type TargetProps = { journey: Journey; color: string };

const widen = 1.4;
// The ring has to fit in the gap above the plate: the smaller the horizon, the smaller the mark.
const fitted = (horizon: number) => Math.min(1.1, Math.max(0.45, horizon / 0.16));

// The mark at the end of the trench. It closes in on the lock when the visitor reaches the end.
export const Target = ({ journey, color }: TargetProps) => {
  const group = useRef<Group>(null);
  const points = useMemo(() => targetSegments(), []);

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;

    const locked = fitted(journey.getHorizon());
    const goal = journey.isLocked() ? locked : locked * widen;
    const scale = MathUtils.damp(node.scale.x, goal, 5, Math.min(delta, 0.1));
    node.scale.setScalar(Math.abs(scale - goal) < 0.002 ? goal : scale);
    if (node.scale.x !== goal) state.invalidate();
  });

  return (
    <group
      ref={group}
      position={[0, 0.2, -targetDepth]}
      scale={fitted(journey.getHorizon()) * widen}
    >
      <Lines points={points} color={color} opacity={0.95} />
    </group>
  );
};
