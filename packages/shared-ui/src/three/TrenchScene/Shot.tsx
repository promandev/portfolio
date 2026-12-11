import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { DynamicDrawUsage, MathUtils, type BufferAttribute, type LineSegments } from 'three';
import type { Journey } from '../../utils/journey';
import { targetDepth } from './utils/trench';

type ShotProps = { journey: Journey; color: string };

const duration = 0.5;
const muzzles = [
  [-1.5, -1.1, -1.2],
  [1.5, -1.1, -1.2],
] as const;

const easeOut = (t: number) => 1 - (1 - t) ** 3;

// Two short bolts from the lower corners of the view to the target. Decorative and brief: the
// reveal of the contact details never waits for it.
export const Shot = ({ journey, color }: ShotProps) => {
  const lines = useRef<LineSegments>(null);
  const positions = useMemo(() => new Float32Array(12), []);
  const seen = useRef(journey.getShots());
  const startedAt = useRef<number | null>(null);

  useFrame((state) => {
    const node = lines.current;
    if (!node) return;

    if (journey.getShots() !== seen.current) {
      seen.current = journey.getShots();
      startedAt.current = performance.now();
    }

    const began = startedAt.current;
    const t = began === null ? 1 : (performance.now() - began) / 1000 / duration;
    node.visible = t < 1;
    if (!node.visible) {
      startedAt.current = null;
      return;
    }

    const { x, y, z } = state.camera.position;
    const head = easeOut(t);
    const tail = easeOut(Math.max(0, t - 0.3));
    muzzles.forEach(([dx, dy, dz], index) => {
      const from = [x + dx, y + dy, z + dz] as const;
      const to = [0, 0.2, -targetDepth] as const;
      for (let axis = 0; axis < 3; axis += 1) {
        const a = from[axis] ?? 0;
        const b = to[axis] ?? 0;
        positions[index * 6 + axis] = MathUtils.lerp(a, b, tail);
        positions[index * 6 + 3 + axis] = MathUtils.lerp(a, b, head);
      }
    });
    (node.geometry.getAttribute('position') as BufferAttribute).needsUpdate = true;
    state.invalidate();
  });

  return (
    <lineSegments ref={lines} visible={false} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          usage={DynamicDrawUsage}
        />
      </bufferGeometry>
      <lineBasicMaterial color={color} fog={false} transparent opacity={1} depthWrite={false} />
    </lineSegments>
  );
};
