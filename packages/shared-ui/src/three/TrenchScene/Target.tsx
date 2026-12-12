import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  LineBasicMaterial,
  MathUtils,
  MeshBasicMaterial,
  PlaneGeometry,
  type Group,
  type Mesh,
  type ShaderMaterial,
} from 'three';
import type { Journey } from '../../utils/journey';
import { flight as course, viewHeight } from './utils/path';
import { glowDisc } from './utils/glow';
import { box, createShape } from './utils/shape';
import { portSegments, targetDepth, targetSegments, trench } from './utils/trench';

type TargetProps = {
  journey: Journey;
  colors: { hull: string; edge: string; lock: string };
};

const widen = 1.5;
// The lock was drawn for a view 13.5 units tall; this keeps it the same share of the screen.
const drawnFor = 13.52;
const screen = viewHeight(trench.standoff) / drawnFor;
// The mark has to fit in the gap above the plate: the smaller the horizon, the smaller the mark.
const fitted = (horizon: number) => screen * Math.min(1.1, Math.max(0.45, horizon / 0.16));

const segments = (points: Float32Array) => {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(points, 3));
  return geometry;
};

const endWall = () => {
  const shape = createShape();
  const { halfWidth: wall, depth } = trench;
  box(shape, [-wall - 0.8, -0.4, -targetDepth - 2], [wall + 0.8, depth + 0.45, -targetDepth], 1);
  for (const y of [1.2, 6.8]) {
    box(shape, [-wall, y - 0.2, -targetDepth], [wall, y + 0.2, -targetDepth + 0.3], 0.6);
  }
  const faces = new BufferGeometry();
  faces.setAttribute('position', new BufferAttribute(new Float32Array(shape.faces), 3));
  const edges = new BufferGeometry();
  edges.setAttribute('position', new BufferAttribute(new Float32Array(shape.edges), 3));
  return { faces, edges };
};

// The end of the run: a wall across the trench with a port in it, and the lock that closes in on
// the port when the visitor reaches the end of the page.
export const Target = ({ journey, colors }: TargetProps) => {
  const lock = useRef<Group>(null);
  const port = useRef<Group>(null);
  const core = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null);
  const placed = useRef(false);
  const parts = useMemo(
    () => ({
      wall: endWall(),
      port: segments(portSegments()),
      lock: segments(targetSegments()),
      disc: new PlaneGeometry(1, 1),
    }),
    [],
  );
  const materials = useMemo(
    () => ({
      hull: new MeshBasicMaterial({
        color: new Color(colors.hull).multiplyScalar(1.15),
        side: DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
      edge: new LineBasicMaterial({ color: colors.edge }),
      port: new LineBasicMaterial({ color: colors.edge, transparent: true, opacity: 0.95 }),
      lock: new LineBasicMaterial({ color: colors.lock, fog: false }),
      core: glowDisc(colors.lock, 0.35),
    }),
    [colors],
  );

  useEffect(
    () => () => {
      parts.wall.faces.dispose();
      parts.wall.edges.dispose();
      parts.port.dispose();
      parts.lock.dispose();
      parts.disc.dispose();
    },
    [parts],
  );
  useEffect(
    () => () => {
      for (const material of Object.values(materials)) material.dispose();
    },
    [materials],
  );

  useFrame((state, delta) => {
    const ring = lock.current;
    if (!ring) return;
    const step = Math.min(delta, 0.1);
    const size = fitted(journey.getHorizon());
    port.current?.scale.setScalar(size);

    const goal = journey.isLocked() ? size : size * widen;
    const scale = placed.current ? MathUtils.damp(ring.scale.x, goal, 5, step) : goal;
    placed.current = true;
    ring.scale.setScalar(Math.abs(scale - goal) < 0.002 ? goal : scale);
    ring.rotation.z = (ring.scale.x / size - 1) * 0.9;

    const target = journey.isLocked() ? 1.1 : 0.35;
    let glowing = false;
    if (core.current) {
      const glow = core.current.material.uniforms.strength;
      if (glow) {
        const next = MathUtils.damp(glow.value as number, target, 5, step);
        glow.value = Math.abs(next - target) < 0.005 ? target : next;
        glowing = glow.value !== target;
      }
      core.current.scale.setScalar(size * 3.2);
      core.current.quaternion.copy(state.camera.quaternion);
    }

    if (ring.scale.x !== goal || glowing) state.invalidate();
  });

  const centre = [0, course.port, -targetDepth + 0.35] as const;

  return (
    <>
      <mesh geometry={parts.wall.faces} material={materials.hull} />
      <lineSegments geometry={parts.wall.edges} material={materials.edge} />
      <group ref={port} position={centre}>
        <lineSegments geometry={parts.port} material={materials.port} />
      </group>
      <mesh ref={core} geometry={parts.disc} material={materials.core} position={centre} />
      <group ref={lock} position={[centre[0], centre[1], centre[2] + 0.1]} scale={screen * widen}>
        <lineSegments geometry={parts.lock} material={materials.lock} />
      </group>
    </>
  );
};
