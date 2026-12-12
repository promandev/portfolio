import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  AdditiveBlending,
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
import { battle, heatAt, planShot, type PlannedShot } from './utils/fire';
import type { FlightState } from './utils/flight';
import { glowPoints } from './utils/glow';
import { emplacements, turretRange } from './utils/turrets';

type BoltsProps = {
  flightRef: RefObject<FlightState>;
  colors: { laser: string; spark: string };
  firing: boolean;
};

const bolts = 48;
const flashes = 24;
const sparks = 80;
const boltLength = 7;
const crossingSpeed = 44;
// Seconds between two shots of the same emplacement; its barrels take turns.
const interval = 0.36;
// How far short of the camera a passing bolt is when the camera starts to sidestep it, and by how
// much. A new sidestep waits until the last one has mostly died away, so a volley makes the
// camera jink once instead of shudder.
const warning = 12;
const sidestep = 0.45;
const settled = 0.2;
const flash = {
  muzzle: { life: 0.1, size: 2.2, strength: 3 },
  impact: { life: 0.32, size: 3.6, strength: 4.5 },
} as const;
const sparkLife = 0.5;
const sparksPerHit = 5;
const gravity = 14;

type Bolt = {
  alive: boolean;
  age: number;
  life: number;
  speed: number;
  from: Vector3;
  to: Vector3;
  heading: Vector3;
  side: number;
  warned: boolean;
  hits: boolean;
};
type Flash = { at: Vector3; age: number; life: number; size: number; strength: number };
type Spark = { at: Vector3; velocity: Vector3; age: number };
type Gun = { due: number; barrel: number };
type Pool = {
  bolts: Bolt[];
  flashes: Flash[];
  sparks: Spark[];
  nextFlash: number;
  nextSpark: number;
  hidden: number;
  guns: Gun[];
};

const createPool = (): Pool => ({
  bolts: Array.from({ length: bolts }, () => ({
    alive: false,
    age: 0,
    life: 0,
    speed: battle.boltSpeed,
    from: new Vector3(),
    to: new Vector3(),
    heading: new Vector3(),
    side: 0,
    warned: false,
    hits: false,
  })),
  flashes: Array.from({ length: flashes }, () => ({
    at: new Vector3(),
    age: 1,
    life: 1,
    size: 0,
    strength: 0,
  })),
  sparks: Array.from({ length: sparks }, () => ({
    at: new Vector3(),
    velocity: new Vector3(),
    age: sparkLife,
  })),
  nextFlash: 0,
  nextSpark: 0,
  hidden: 0.3,
  guns: emplacements.map(() => ({ due: 0, barrel: 0 })),
});

const random = (from: number, to: number) => from + Math.random() * (to - from);
const none = new Matrix4().makeScale(0, 0, 0);
const scratch = new Object3D();
const head = new Vector3();
const facing = new Vector3();
const normal = new Vector3();
const twin = new Vector3();
const still = new Vector3();
const muzzle = new Vector3();

const light = (pool: Pool, at: Vector3, kind: keyof typeof flash) => {
  const slot = pool.flashes[pool.nextFlash];
  pool.nextFlash = (pool.nextFlash + 1) % flashes;
  if (!slot) return;
  slot.at.copy(at);
  slot.age = 0;
  slot.life = flash[kind].life;
  slot.size = flash[kind].size;
  slot.strength = flash[kind].strength;
};

// A strike on the wall or the floor: a flash and a few sparks thrown off the surface.
const strike = (pool: Pool, at: Vector3) => {
  light(pool, at, 'impact');
  const floor = at.y < 0.6;
  normal.set(floor ? 0 : -Math.sign(at.x), floor ? 1 : 0, 0);
  for (let count = 0; count < sparksPerHit; count += 1) {
    const spark = pool.sparks[pool.nextSpark];
    pool.nextSpark = (pool.nextSpark + 1) % sparks;
    if (!spark) continue;
    spark.age = 0;
    spark.at.copy(at);
    spark.velocity
      .set(random(-2.5, 2.5), random(1, 4), random(-2.5, 2.5))
      .addScaledVector(normal, random(2, 6));
  }
};

const launch = (pool: Pool, shot: PlannedShot, offset: Vector3) => {
  const bolt = pool.bolts.find((candidate) => !candidate.alive);
  if (!bolt) return;
  bolt.from.set(...shot.from).add(offset);
  bolt.to.set(...shot.to).add(offset);
  bolt.heading.copy(bolt.to).sub(bolt.from);
  const length = bolt.heading.length();
  bolt.heading.divideScalar(length);
  bolt.speed = shot.kind === 'over' ? crossingSpeed : battle.boltSpeed;
  bolt.hits = shot.kind === 'hit';
  bolt.life = length / bolt.speed + (bolt.hits ? 0 : 0.6);
  bolt.side = shot.kind === 'pass' ? shot.side : 0;
  bolt.age = 0;
  bolt.warned = false;
  bolt.alive = true;
};

// One volley: a bolt, or two side by side from twin barrels, and the flash at the muzzle.
const volley = (pool: Pool, shot: PlannedShot) => {
  launch(pool, shot, still);
  light(pool, muzzle.set(...shot.from), 'muzzle');
  if (!shot.twin) return;
  const passing = shot.kind === 'pass';
  launch(pool, shot, twin.set(passing ? shot.side * 0.35 : 0, passing ? 0 : 0.3, 0.9));
};

// Moves every bolt, flash and spark on by one frame, asks the camera to sidestep the bolts about
// to pass and writes it all into what draws it. Says whether anything is still alight.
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
        .multiplyScalar(bolt.speed * Math.min(bolt.age, bolt.life))
        .add(bolt.from);
      const short = camera.z - head.z;
      if (bolt.side !== 0 && !bolt.warned && short < warning) {
        bolt.warned = true;
        if (Math.abs(flight.dodge) < settled) flight.dodge = -bolt.side * sidestep;
      }
      if (bolt.age >= bolt.life || short < -8) {
        bolt.alive = false;
        if (bolt.hits) strike(pool, bolt.to);
      }
    }
    if (bolt.alive) {
      scratch.position.copy(head).addScaledVector(bolt.heading, -boltLength / 2);
      scratch.lookAt(facing.copy(scratch.position).add(bolt.heading));
      scratch.updateMatrix();
      positions.setXYZ(index, head.x, head.y, head.z);
    }
    for (const mesh of meshes) mesh.setMatrixAt(index, bolt.alive ? scratch.matrix : none);
    sizes.setX(index, bolt.alive ? 1.6 : 0);
    strengths.setX(index, bolt.alive ? 2.6 : 0);
  });
  for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;

  pool.flashes.forEach((slot, index) => {
    slot.age = Math.min(slot.life, slot.age + step);
    const left = 1 - slot.age / slot.life;
    const at = bolts + index;
    positions.setXYZ(at, slot.at.x, slot.at.y, slot.at.z);
    sizes.setX(at, left > 0 ? slot.size * (0.6 + left * 0.4) : 0);
    strengths.setX(at, left > 0 ? slot.strength * left : 0);
  });

  pool.sparks.forEach((spark, index) => {
    spark.age = Math.min(sparkLife, spark.age + step);
    const left = 1 - spark.age / sparkLife;
    const at = bolts + flashes + index;
    if (left > 0) {
      spark.velocity.y -= gravity * step;
      spark.at.addScaledVector(spark.velocity, step);
    }
    positions.setXYZ(at, spark.at.x, spark.at.y, spark.at.z);
    sizes.setX(at, left > 0 ? 0.45 : 0);
    strengths.setX(at, left > 0 ? 2.4 * left : 0);
  });

  positions.needsUpdate = true;
  sizes.needsUpdate = true;
  strengths.needsUpdate = true;

  return (
    pool.bolts.some((bolt) => bolt.alive) ||
    pool.flashes.some((slot) => slot.age < slot.life) ||
    pool.sparks.some((spark) => spark.age < sparkLife)
  );
};

// The battle: green bolts up the trench at the camera from the two emplacements and from guns it
// never gets to see, more of them on every flight. Some fly just past and the camera sidesteps
// them, some strike the walls and the floor ahead in a burst of sparks, some cross high above the
// trench. Shots start only while the page scrolls and the last of them is gone within two
// seconds, so a page at rest still draws nothing.
export const Bolts = ({ flightRef, colors, firing }: BoltsProps) => {
  const cores = useRef<InstancedMesh>(null);
  const halos = useRef<InstancedMesh>(null);
  const glints = useRef<Points>(null);
  const pool = useRef(createPool());
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  const parts = useMemo(() => {
    const glows = new BufferGeometry();
    const count = bolts + flashes + sparks;
    const positions = new BufferAttribute(new Float32Array(count * 3), 3);
    const sizes = new BufferAttribute(new Float32Array(count), 1);
    const strengths = new BufferAttribute(new Float32Array(count), 1);
    for (const attribute of [positions, sizes, strengths]) attribute.setUsage(DynamicDrawUsage);
    const laser = new Color(colors.laser);
    const spark = new Color(colors.spark);
    const tints = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const tint = index < bolts + flashes ? laser : spark;
      tints.set([tint.r, tint.g, tint.b], index * 3);
    }
    glows.setAttribute('position', positions);
    glows.setAttribute('size', sizes);
    glows.setAttribute('strength', strengths);
    glows.setAttribute('color', new BufferAttribute(tints, 3));
    return {
      core: new BoxGeometry(0.07, 0.07, boltLength),
      halo: new BoxGeometry(0.18, 0.18, boltLength * 1.06),
      glows,
    };
  }, [colors.laser, colors.spark]);
  const materials = useMemo(
    () => ({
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
    const points = glints.current;
    if (!core || !halo || !points) return;
    const step = Math.min(delta, 0.05);
    const { x, y, z } = state.camera.position;
    const camera = [x, y, z] as const;
    const flight = flightRef.current;
    const shots = pool.current;
    const flying = firing && flight.speed >= 3;

    const heat = heatAt(flight.distance);
    if (flying && heat > 0) {
      shots.hidden -= step * heat * battle.volleys * Math.min(1, flight.speed / 20);
      while (shots.hidden <= 0) {
        shots.hidden += random(0.5, 1.5);
        volley(shots, planShot(Math.random, camera, flight.speed));
      }
    } else {
      shots.hidden = Math.min(shots.hidden, 0.3);
    }

    emplacements.forEach((emplacement, index) => {
      const gun = shots.guns[index];
      if (!gun) return;
      const short = emplacement.distance - flight.distance;
      const inRange = short > turretRange.nearest && short < turretRange.farthest;
      if (!flying || !inRange) {
        gun.due = interval * 0.4;
        return;
      }
      gun.due -= step;
      if (gun.due > 0) return;
      gun.due += interval;
      const barrel = emplacement.muzzles[gun.barrel];
      gun.barrel = 1 - gun.barrel;
      if (!barrel) return;
      volley(shots, { ...planShot(Math.random, camera, flight.speed, barrel), twin: false });
    });

    if (advance(shots, step, state.camera.position, flight, [core, halo], points.geometry)) {
      state.invalidate();
    }
  });

  return (
    <>
      <instancedMesh ref={halos} args={[parts.halo, materials.halo, bolts]} frustumCulled={false} />
      <instancedMesh ref={cores} args={[parts.core, materials.core, bolts]} frustumCulled={false} />
      <points ref={glints} geometry={parts.glows} material={materials.glow} frustumCulled={false} />
    </>
  );
};
