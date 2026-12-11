import { useFrame } from '@react-three/fiber';
import { useRef, type ReactNode } from 'react';
import { MathUtils, type Group } from 'three';
import { useParallaxTarget } from './hooks/useParallaxTarget';

type ParallaxProps = { depth: number; children: ReactNode };

export const Parallax = ({ depth, children }: ParallaxProps) => {
  const group = useRef<Group>(null);
  const target = useParallaxTarget();

  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;
    const { x, y, scroll } = target.current;
    node.position.x = MathUtils.damp(node.position.x, -x * depth, 2.5, delta);
    node.position.y = MathUtils.damp(node.position.y, (y + scroll) * depth, 2.5, delta);
  });

  return <group ref={group}>{children}</group>;
};
