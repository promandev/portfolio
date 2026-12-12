import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  LineBasicMaterial,
  Matrix4,
  MeshBasicMaterial,
  Object3D,
  Vector3,
  type InstancedMesh,
  type Points,
} from 'three';
import { drawShape, type ShapeColors } from './utils/drawn';
import type { FlightState } from './utils/flight';
import { glowPoints } from './utils/glow';
import { buildTurret, turretPlaces, turretRange } from './utils/turrets';

type TurretsProps = {
  flightRef: RefObject<FlightState>;
  colors: ShapeColors & { laser: string };
  firing: boolean;
};

const bolts = 12;
const boltSpeed = 58;
const boltLength = 7;
// Seconds between two shots of the same emplacement; the barrels take turns.
const interval = 0.36;
const flashLife = 0.12;
// How far short of the camera a bolt is when the camera starts to sidestep it, and by how much.
const warning = 12;
const sidestep = 0.42;

type Bolt = {
  alive: boolean;
  age: number;
  life: number;
  from: Vector3;
  heading: Vector3;
  miss: number;
  warned: boolean;
};
type Gun = { due: number; barrel: number };
type Pool = { bolts: Bolt[]; guns: Gun[]; flashes: number[] };

const turrets = turretPlaces.map((place) => ({ ...place, ...buildTurret(place.side) }));
const muzzles = turrets.flatMap((turret) =>
  turret.muzzles.map(([x, y, z]) => new Vector3(x, y, z - turret.distance)),
);

const createPool = (): Pool => ({
  bolts: Array.from({ length: bolts }, () => ({
    alive: false,
    age: 0,
    life: 0,
    from: new Vector3(),
    heading: new Vector3(),
    miss: 0,
    warned: false,
  })),
  guns: turrets.map(() => ({ due: 0, barrel: 0 })),
  flashes: muzzles.map(() => flashLife),
});

const random = (from: number, to: number) => from + Math.random() * (to - from);
const none = new Matrix4().makeScale(0, 0, 0);
const scratch = new Object3D();
const head = new Vector3();
const facing = new Vector3();
const aim = new Vector3();

// Aims a bolt to pass just beside the camera, where the camera will be when the bolt gets there.
const launch = (pool: Pool, muzzle: Vector3, side: number, camera: Vector3, speed: number) => {
  const bolt = pool.bolts.find((candidate) => !candidate.alive);
  if (!bolt) return;

  const arrival = Math.abs(camera.z - muzzle.z) / (boltSpeed + speed);
  bolt.miss = Math.random() < 0.7 ? side : -side;
  aim.set(
    camera.x + bolt.miss * random(1.8, 2.6),
    camera.y + random(-0.2, 0.8),
    camera.z - speed * arrival * 0.85,
  );
  bolt.from.copy(muzzle);
  bolt.heading.copy(aim).sub(muzzle).normalize();
  bolt.life = muzzle.distanceTo(aim) / boltSpeed + 0.6;
  bolt.age = 0;
  bolt.warned = false;
  bolt.alive = true;
};

// Moves every bolt on by one frame, asks the camera to sidestep the ones about to pass and writes
// them into the meshes that draw them. Says whether anything is still flying.
const advance = (
  pool: Pool,
  step: number,
  camera: Vector3,
  flight: FlightState,
  meshes: readonly InstancedMesh[],
  glows: BufferGeometry,
) => {
  const positions = glows.getAttribute('position') as BufferAttribute;
  const sizes = glows.getAttribute('size') as BufferAttribute;
  const strengths = glows.getAttribute('strength') as BufferAttribute;

  pool.bolts.forEach((bolt, index) => {
    if (bolt.alive) {
      bolt.age += step;
      head
        .copy(bolt.heading)
        .multiplyScalar(boltSpeed * bolt.age)
        .add(bolt.from);
      const short = camera.z - head.z;
      if (!bolt.warned && short < warning) {
        bolt.warned = true;
        flight.dodge = -bolt.miss * sidestep;
      }
      bolt.alive = bolt.age < bolt.life && short > -8;
    }
    if (bolt.alive) {
      scratch.position.copy(head);
      scratch.lookAt(facing.copy(head).add(bolt.heading));
      scratch.updateMatrix();
      positions.setXYZ(index, head.x, head.y, head.z);
    }
    for (const mesh of meshes) mesh.setMatrixAt(index, bolt.alive ? scratch.matrix : none);
    sizes.setX(index, bolt.alive ? 1.6 : 0);
    strengths.setX(index, bolt.alive ? 2.6 : 0);
  });
  for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;

  pool.flashes.forEach((age, index) => {
    const next = Math.min(flashLife, age + step);
    pool.flashes[index] = next;
    const left = 1 - next / flashLife;
    sizes.setX(bolts + index, left > 0 ? 2.2 * (0.6 + left * 0.4) : 0);
    strengths.setX(bolts + index, left > 0 ? left * 3 : 0);
  });
  positions.needsUpdate = true;
  sizes.needsUpdate = true;
  strengths.needsUpdate = true;

  return pool.bolts.some((bolt) => bolt.alive) || pool.flashes.some((age) => age < flashLife);
};

// The two emplacements on the run. While the camera flies towards one of them it fires green bolts
// back up the trench, each aimed to pass just beside the camera, which sidesteps as it goes by.
// Shots start only while the page scrolls and the last of them is gone within two seconds, so a
// page at rest still draws nothing.
export const Turrets = ({ flightRef, colors, firing }: TurretsProps) => {
  const cores = useRef<InstancedMesh>(null);
  const halos = useRef<InstancedMesh>(null);
  const sparks = useRef<Points>(null);
  const pool = useRef(createPool());
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  const drawn = useMemo(() => turrets.map((turret) => drawShape(turret.shape, colors)), [colors]);
  const parts = useMemo(() => {
    const glows = new BufferGeometry();
    const count = bolts + muzzles.length;
    const positions = new BufferAttribute(new Float32Array(count * 3), 3);
    muzzles.forEach((muzzle, index) => {
      positions.setXYZ(bolts + index, muzzle.x, muzzle.y, muzzle.z);
    });
    const sizes = new BufferAttribute(new Float32Array(count), 1);
    const strengths = new BufferAttribute(new Float32Array(count), 1);
    for (const attribute of [positions, sizes, strengths]) attribute.setUsage(DynamicDrawUsage);
    const laser = new Color(colors.laser);
    const tints = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      tints.set([laser.r, laser.g, laser.b], index * 3);
    }
    glows.setAttribute('position', positions);
    glows.setAttribute('size', sizes);
    glows.setAttribute('strength', strengths);
    glows.setAttribute('color', new BufferAttribute(tints, 3));
    return {
      core: new BoxGeometry(0.07, 0.07, boltLength),
      halo: new BoxGeometry(0.22, 0.22, boltLength * 1.06),
      glows,
    };
  }, [colors.laser]);
  const materials = useMemo(
    () => ({
      hull: new MeshBasicMaterial({
        vertexColors: true,
        side: DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
      edge: new LineBasicMaterial({ vertexColors: true }),
      lamp: glowPoints([36, 132], size.height * dpr),
      core: new MeshBasicMaterial({ color: new Color(colors.laser).lerp(new Color('#fff'), 0.5) }),
      halo: new MeshBasicMaterial({
        color: colors.laser,
        transparent: true,
        opacity: 0.28,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
      glow: glowPoints([30, 170], size.height * dpr, 0.1),
    }),
    [colors.laser, size.height, dpr],
  );

  useEffect(
    () => () => {
      for (const set of drawn) {
        set.faces.dispose();
        set.edges.dispose();
        set.lights.dispose();
      }
    },
    [drawn],
  );
  useEffect(
    () => () => {
      for (const part of Object.values(parts)) part.dispose();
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
    const core = cores.current;
    const halo = halos.current;
    const glints = sparks.current;
    if (!core || !halo || !glints) return;
    const step = Math.min(delta, 0.05);
    const camera = state.camera.position;
    const flight = flightRef.current;
    const shots = pool.current;

    turrets.forEach((turret, index) => {
      const gun = shots.guns[index];
      if (!gun) return;
      const short = turret.distance - flight.distance;
      const inRange = short > turretRange.nearest && short < turretRange.farthest;
      if (!firing || !inRange || flight.speed < 3) {
        gun.due = interval * 0.4;
        return;
      }
      gun.due -= step;
      if (gun.due > 0) return;
      gun.due += interval;
      const barrel = index * 2 + gun.barrel;
      const muzzle = muzzles[barrel];
      gun.barrel = 1 - gun.barrel;
      if (!muzzle) return;
      launch(shots, muzzle, turret.side, camera, flight.speed);
      shots.flashes[barrel] = 0;
    });

    if (advance(shots, step, camera, flight, [core, halo], glints.geometry)) state.invalidate();
  });

  return (
    <>
      {turrets.map((turret, index) => {
        const set = drawn[index];
        if (!set) return null;
        return (
          <group key={turret.distance} position={[0, 0, -turret.distance]}>
            <mesh geometry={set.faces} material={materials.hull} />
            <lineSegments geometry={set.edges} material={materials.edge} />
            <points geometry={set.lights} material={materials.lamp} frustumCulled={false} />
          </group>
        );
      })}
      <instancedMesh ref={halos} args={[parts.halo, materials.halo, bolts]} frustumCulled={false} />
      <instancedMesh ref={cores} args={[parts.core, materials.core, bolts]} frustumCulled={false} />
      <points ref={sparks} geometry={parts.glows} material={materials.glow} frustumCulled={false} />
    </>
  );
};
