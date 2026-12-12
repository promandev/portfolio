import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  LineBasicMaterial,
  type LineSegments,
} from 'three';
import { seededRandom } from '../../utils/random';
import type { FlightState } from './utils/flight';
import { trench } from './utils/trench';

type StreaksProps = { flightRef: RefObject<FlightState>; count: number; color: string };

const span = 70;

// Specks of dust hanging in the trench that stretch into streaks with speed. Each one is fixed in
// the world and repeats every `span` units, so they pour past the camera however far it flies.
export const Streaks = ({ flightRef, count, color }: StreaksProps) => {
  const lines = useRef<LineSegments<BufferGeometry, LineBasicMaterial>>(null);
  const specks = useMemo(() => {
    const random = seededRandom(2024);
    return Array.from({ length: count }, () => ({
      x: (random() * 2 - 1) * (trench.halfWidth - 0.4),
      y: 0.3 + random() * (trench.depth - 0.3),
      phase: random() * span,
    }));
  }, [count]);
  const geometry = useMemo(() => {
    const shape = new BufferGeometry();
    const positions = new BufferAttribute(new Float32Array(count * 6), 3);
    positions.setUsage(DynamicDrawUsage);
    shape.setAttribute('position', positions);
    const tint = new Color(color);
    const colors = new Float32Array(count * 6);
    for (let speck = 0; speck < count; speck += 1) colors.set([tint.r, tint.g, tint.b], speck * 6);
    shape.setAttribute('color', new BufferAttribute(colors, 3));
    return shape;
  }, [count, color]);
  const material = useMemo(
    () =>
      new LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
        opacity: 0,
      }),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(() => {
    const node = lines.current;
    if (!node) return;
    const { speed, distance } = flightRef.current;
    node.visible = speed > 4;
    if (!node.visible) return;

    const length = Math.min(9, speed * 0.05);
    node.material.opacity = Math.min(0.85, speed / 90);
    const positions = node.geometry.getAttribute('position') as BufferAttribute;
    specks.forEach(({ x, y, phase }, index) => {
      const ahead = (((phase - distance) % span) + span) % span;
      const z = -(distance + ahead);
      positions.setXYZ(index * 2, x, y, z);
      positions.setXYZ(index * 2 + 1, x, y, z - length);
    });
    positions.needsUpdate = true;
  });

  return <lineSegments ref={lines} geometry={geometry} material={material} frustumCulled={false} />;
};
