import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Matrix4,
  MeshBasicMaterial,
  Object3D,
  Vector3,
  type InstancedMesh,
  type Points,
} from 'three';
import type { FlightState } from './utils/flight';
import { glowPoints } from './utils/glow';
import { modulesAround, trench, variantOf, type TrenchModule } from './utils/trench';

type FireProps = {
  modules: readonly TrenchModule[];
  flightRef: RefObject<FlightState>;
  colors: { bolt: string; burst: string };
};

const bolts = 24;
const bursts = 12;
const boltSpeed = 75;
const boltLength = 2.6;
const burstLife = 0.55;

type Bolt = { alive: boolean; age: number; life: number; from: Vector3; heading: Vector3 };
type Burst = { alive: boolean; age: number; at: Vector3; size: number };
type Pool = { bolts: Bolt[]; bursts: Burst[]; due: number };

const createPool = (): Pool => ({
  bolts: Array.from({ length: bolts }, () => ({
    alive: false,
    age: 0,
    life: 0,
    from: new Vector3(),
    heading: new Vector3(),
  })),
  bursts: Array.from({ length: bursts }, () => ({
    alive: false,
    age: 0,
    at: new Vector3(),
    size: 0,
  })),
  due: 0,
});

const random = (from: number, to: number) => from + Math.random() * (to - from);
const none = new Matrix4().makeScale(0, 0, 0);
const scratch = new Object3D();
const head = new Vector3();
const facing = new Vector3();

const muzzlesAhead = (modules: readonly TrenchModule[], distance: number, camera: Vector3) => {
  const found: Vector3[] = [];
  for (const place of modulesAround(distance, 3)) {
    const turrets = modules[variantOf(place)]?.turrets ?? [];
    for (let index = 0; index < turrets.length; index += 3) {
      const z = (turrets[index + 2] ?? 0) - place * trench.module;
      const ahead = camera.z - z;
      if (ahead > 25 && ahead < 110) {
        found.push(new Vector3(turrets[index] ?? 0, turrets[index + 1] ?? 0, z));
      }
    }
  }
  return found;
};

const launch = (pool: Pool, muzzles: readonly Vector3[], camera: Vector3) => {
  const bolt = pool.bolts.find((candidate) => !candidate.alive);
  const muzzle = muzzles[Math.floor(Math.random() * muzzles.length)];
  if (!bolt || !muzzle) return;

  const aim = new Vector3(random(-2.6, 2.6), random(0.8, 5.5), camera.z - random(4, 28));
  bolt.from.copy(muzzle);
  bolt.heading.copy(aim).sub(muzzle).normalize();
  bolt.life = (muzzle.distanceTo(aim) / boltSpeed) * random(1.1, 1.6);
  bolt.age = 0;
  bolt.alive = true;
};

const explode = (pool: Pool, at: Vector3) => {
  const burst = pool.bursts.find((candidate) => !candidate.alive);
  if (!burst) return;
  burst.at.copy(at);
  burst.size = random(1.6, 3.2);
  burst.age = 0;
  burst.alive = true;
};

// Moves every bolt and burst on by one frame and writes them into the meshes that draw them.
const advance = (pool: Pool, step: number, shells: InstancedMesh, flak: BufferGeometry) => {
  pool.bolts.forEach((bolt, index) => {
    if (bolt.alive) {
      bolt.age += step;
      if (bolt.age >= bolt.life) {
        bolt.alive = false;
        head
          .copy(bolt.heading)
          .multiplyScalar(boltSpeed * bolt.life)
          .add(bolt.from);
        if (Math.random() < 0.45) explode(pool, head);
      }
    }
    if (!bolt.alive) {
      shells.setMatrixAt(index, none);
      return;
    }
    head
      .copy(bolt.heading)
      .multiplyScalar(boltSpeed * bolt.age)
      .add(bolt.from);
    scratch.position.copy(head);
    scratch.lookAt(facing.copy(head).add(bolt.heading));
    scratch.updateMatrix();
    shells.setMatrixAt(index, scratch.matrix);
  });
  shells.instanceMatrix.needsUpdate = true;

  const positions = flak.getAttribute('position') as BufferAttribute;
  const sizes = flak.getAttribute('size') as BufferAttribute;
  const strengths = flak.getAttribute('strength') as BufferAttribute;
  pool.bursts.forEach((burst, index) => {
    if (burst.alive) {
      burst.age += step;
      burst.alive = burst.age < burstLife;
    }
    const t = burst.age / burstLife;
    positions.setXYZ(index, burst.at.x, burst.at.y, burst.at.z);
    sizes.setX(index, burst.alive ? burst.size * (0.3 + t * 0.9) : 0);
    strengths.setX(index, burst.alive ? (1 - t) ** 2 * 2.2 : 0);
  });
  positions.needsUpdate = true;
  sizes.needsUpdate = true;
  strengths.needsUpdate = true;

  return pool.bolts.some((bolt) => bolt.alive) || pool.bursts.some((burst) => burst.alive);
};

// The emplacements on the rim fire across the trench while the camera is moving, and some of the
// bolts end in a burst of flak. Shots start only while the page scrolls and the last of them dies
// within a second, so a page at rest still draws nothing.
export const Fire = ({ modules, flightRef, colors }: FireProps) => {
  const shells = useRef<InstancedMesh>(null);
  const flakPoints = useRef<Points>(null);
  const pool = useRef(createPool());
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  const shell = useMemo(() => new BoxGeometry(0.09, 0.09, boltLength), []);
  const shellMaterial = useMemo(() => new MeshBasicMaterial({ color: colors.bolt }), [colors]);
  const flak = useMemo(() => {
    const geometry = new BufferGeometry();
    const position = new BufferAttribute(new Float32Array(bursts * 3), 3);
    const sizes = new BufferAttribute(new Float32Array(bursts), 1);
    const strengths = new BufferAttribute(new Float32Array(bursts), 1);
    for (const attribute of [position, sizes, strengths]) attribute.setUsage(DynamicDrawUsage);
    const tint = new Color(colors.burst);
    const tints = new Float32Array(bursts * 3);
    for (let burst = 0; burst < bursts; burst += 1) tints.set([tint.r, tint.g, tint.b], burst * 3);
    geometry.setAttribute('position', position);
    geometry.setAttribute('size', sizes);
    geometry.setAttribute('strength', strengths);
    geometry.setAttribute('color', new BufferAttribute(tints, 3));
    return geometry;
  }, [colors]);
  const flakMaterial = useMemo(
    () => glowPoints([20, 140], size.height * dpr, 0.12),
    [size.height, dpr],
  );

  useEffect(
    () => () => {
      shell.dispose();
      shellMaterial.dispose();
      flak.dispose();
      flakMaterial.dispose();
    },
    [shell, shellMaterial, flak, flakMaterial],
  );

  useFrame((state, delta) => {
    const node = shells.current;
    const points = flakPoints.current;
    if (!node || !points) return;
    const step = Math.min(delta, 0.05);
    const camera = state.camera.position;
    const { speed, distance } = flightRef.current;
    const shots = pool.current;

    if (speed > 12) {
      shots.due += step * Math.min(7, speed * 0.06);
      while (shots.due >= 1) {
        shots.due -= 1;
        launch(shots, muzzlesAhead(modules, distance, camera), camera);
      }
    } else {
      shots.due = 0;
    }

    if (advance(shots, step, node, points.geometry)) state.invalidate();
  });

  return (
    <>
      <instancedMesh ref={shells} args={[shell, shellMaterial, bolts]} frustumCulled={false} />
      <points ref={flakPoints} geometry={flak} material={flakMaterial} frustumCulled={false} />
    </>
  );
};
