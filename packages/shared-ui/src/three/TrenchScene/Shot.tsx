import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  LineBasicMaterial,
  MeshBasicMaterial,
  PlaneGeometry,
  Vector3,
  type Group,
  type LineSegments,
  type Mesh,
  type ShaderMaterial,
} from 'three';
import type { Journey } from '../../utils/journey';
import { playBlast } from '../../utils/sound';
import type { FlightState } from './utils/flight';
import { glowDisc } from './utils/glow';
import { flight as course, viewHeight } from './utils/path';
import { targetDepth, trench } from './utils/trench';

type ShotProps = {
  journey: Journey;
  flightRef: RefObject<FlightState>;
  colors: { bolt: string; blast: string };
};

// The shot flies for `travel` seconds; the hit then flashes and its rings spread until `done`.
const travel = 0.42;
const done = 1.9;
const rings = 3;
// The bolts leave from the lower corners of what can be seen of the trench, which at the end of
// the page is only the gap above the contact plate, a few units in front of the camera.
const muzzles = [-0.8, 0.8] as const;
const muzzleDistance = 5;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

const ring = () => {
  const points: number[] = [];
  const steps = 64;
  for (let index = 0; index < steps; index += 1) {
    const from = (index / steps) * Math.PI * 2;
    const to = ((index + 1) / steps) * Math.PI * 2;
    points.push(Math.cos(from), Math.sin(from), 0, Math.cos(to), Math.sin(to), 0);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  return geometry;
};

const port = new Vector3(0, course.port, -targetDepth + 0.6);
const reach = viewHeight(trench.standoff);
const from = new Vector3();
const ray = new Vector3();

// Two bolts from below the view into the port, then a flash and rings of light spreading from
// the hit while the camera shakes. It is decoration only: the contact details never wait for it.
export const Shot = ({ journey, flightRef, colors }: ShotProps) => {
  const bolts = useRef<(Mesh | null)[]>([]);
  const blast = useRef<Group>(null);
  const flash = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null);
  const waves = useRef<(LineSegments | null)[]>([]);
  const seen = useRef(journey.getShots());
  const startedAt = useRef<number | null>(null);
  const struck = useRef(false);

  const parts = useMemo(
    () => ({ bolt: new BoxGeometry(0.16, 0.16, 3), ring: ring(), disc: new PlaneGeometry(1, 1) }),
    [],
  );
  const materials = useMemo(
    () => ({
      bolt: new MeshBasicMaterial({ color: colors.bolt, fog: false }),
      flash: Object.assign(glowDisc(colors.blast, 0), { depthTest: false }),
      waves: Array.from(
        { length: rings },
        () =>
          new LineBasicMaterial({
            color: colors.bolt,
            transparent: true,
            blending: AdditiveBlending,
            depthWrite: false,
            depthTest: false,
            fog: false,
          }),
      ),
    }),
    [colors],
  );

  useEffect(
    () => () => {
      parts.bolt.dispose();
      parts.ring.dispose();
      parts.disc.dispose();
    },
    [parts],
  );
  useEffect(
    () => () => {
      materials.bolt.dispose();
      materials.flash.dispose();
      for (const material of materials.waves) material.dispose();
    },
    [materials],
  );

  useFrame((state) => {
    const group = blast.current;
    if (!group) return;
    const flight = flightRef.current;

    if (journey.getShots() !== seen.current) {
      seen.current = journey.getShots();
      startedAt.current = performance.now();
      struck.current = false;
      flight.shake = Math.max(flight.shake, 0.25);
    }

    const began = startedAt.current;
    const t = began === null ? done : (performance.now() - began) / 1000;
    const active = t < done;
    group.visible = active;
    if (!active) {
      startedAt.current = null;
      return;
    }

    const camera = state.camera;
    const flying = t < travel;
    const gapBottom = 1 - 4 * journey.getHorizon() + 0.04;
    muzzles.forEach((muzzle, index) => {
      const bolt = bolts.current[index];
      if (!bolt) return;
      bolt.visible = flying;
      if (!flying) return;
      ray.set(muzzle, gapBottom, 0.5).unproject(camera).sub(camera.position).normalize();
      from.copy(camera.position).addScaledVector(ray, muzzleDistance);
      bolt.position.copy(from).lerp(port, easeOut(t / travel));
      bolt.lookAt(port);
    });

    const after = t - travel;
    if (after >= 0 && !struck.current) {
      struck.current = true;
      flight.shake = 1;
      playBlast();
    }
    const hit = clamp(after / (done - travel));
    if (flash.current) {
      const strength = flash.current.material.uniforms.strength;
      if (strength) strength.value = after < 0 ? 0 : 4.5 * Math.exp(-after * 3.5);
      flash.current.visible = after >= 0;
      flash.current.position.copy(port);
      flash.current.quaternion.copy(camera.quaternion);
      flash.current.scale.setScalar(reach * (0.25 + easeOut(clamp(after * 3)) * 0.9));
    }

    waves.current.forEach((wave, index) => {
      if (!wave) return;
      const local = clamp(hit * 1.25 - index * 0.12);
      wave.visible = after >= 0 && local > 0 && local < 1;
      wave.position.copy(port);
      wave.scale.setScalar(reach * (0.03 + easeOut(local) * (0.3 + index * 0.18)));
      if (wave.material instanceof LineBasicMaterial) wave.material.opacity = (1 - local) ** 1.5;
    });

    state.invalidate();
  });

  return (
    <group ref={blast} visible={false}>
      {muzzles.map((muzzle, index) => (
        <mesh
          key={muzzle}
          ref={(node) => {
            bolts.current[index] = node;
          }}
          geometry={parts.bolt}
          material={materials.bolt}
          frustumCulled={false}
        />
      ))}
      <mesh
        ref={flash}
        geometry={parts.disc}
        material={materials.flash}
        frustumCulled={false}
        renderOrder={3}
      />
      {materials.waves.map((material, index) => (
        <lineSegments
          key={material.uuid}
          ref={(node) => {
            waves.current[index] = node;
          }}
          geometry={parts.ring}
          material={material}
          frustumCulled={false}
        />
      ))}
    </group>
  );
};
