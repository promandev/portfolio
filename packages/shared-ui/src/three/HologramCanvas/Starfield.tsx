import { useMemo } from 'react';
import { starPositions } from './utils/geometry';

type StarfieldProps = { count: number; color: string };

export const Starfield = ({ count, color }: StarfieldProps) => {
  const positions = useMemo(() => starPositions(count, 29), [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.045}
        transparent
        opacity={0.8}
        depthWrite={false}
        fog={false}
      />
    </points>
  );
};
