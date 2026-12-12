import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  PlaneGeometry,
  type Group,
  type Mesh,
} from 'three';
import { seededRandom } from '../../utils/random';
import { glowDisc, glowPoints } from './utils/glow';

type SkyProps = {
  stars: number;
  colors: { star: string; warm: string; haze: string };
};

const radius = 300;

// The stars above the trench and the haze at its far end. Both travel with the camera, so they
// sit at an endless distance and never slide past like the walls do.
export const Sky = ({ stars, colors }: SkyProps) => {
  const group = useRef<Group>(null);
  const haze = useRef<Mesh>(null);
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  const field = useMemo(() => {
    const random = seededRandom(1977);
    const cool = new Color(colors.star);
    const warm = new Color(colors.warm);
    const positions = new Float32Array(stars * 3);
    const sizes = new Float32Array(stars);
    const strengths = new Float32Array(stars);
    const tints = new Float32Array(stars * 3);
    for (let star = 0; star < stars; star += 1) {
      const angle = random() * Math.PI * 2;
      const rise = 0.06 + random() * 0.94;
      const flat = Math.sqrt(1 - rise * rise);
      positions.set(
        [radius * flat * Math.cos(angle), radius * rise, radius * flat * Math.sin(angle)],
        star * 3,
      );
      sizes[star] = 0.6 + random() ** 3 * 2.4;
      strengths[star] = 0.35 + random() * 0.65;
      const tint = random() < 0.12 ? warm : cool;
      tints.set([tint.r, tint.g, tint.b], star * 3);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('size', new BufferAttribute(sizes, 1));
    geometry.setAttribute('strength', new BufferAttribute(strengths, 1));
    geometry.setAttribute('color', new BufferAttribute(tints, 3));
    return geometry;
  }, [stars, colors]);
  const starMaterial = useMemo(() => {
    const material = glowPoints([radius * 4, radius * 5], size.height * dpr);
    material.fog = false;
    return material;
  }, [size.height, dpr]);
  const disc = useMemo(() => new PlaneGeometry(1, 1), []);
  // The haze glows over the far walls instead of hiding behind them: it is the light the run is
  // heading into.
  const hazeMaterial = useMemo(() => {
    const material = glowDisc(colors.haze, 0.16);
    material.depthTest = false;
    return material;
  }, [colors]);

  useEffect(
    () => () => {
      field.dispose();
      disc.dispose();
      starMaterial.dispose();
      hazeMaterial.dispose();
    },
    [field, disc, starMaterial, hazeMaterial],
  );

  useFrame((state) => {
    group.current?.position.copy(state.camera.position);
    if (haze.current) {
      haze.current.position.set(0, 1.5, -170);
      haze.current.quaternion.copy(state.camera.quaternion);
    }
  });

  return (
    <group ref={group}>
      <points geometry={field} material={starMaterial} frustumCulled={false} />
      <mesh
        ref={haze}
        geometry={disc}
        material={hazeMaterial}
        scale={120}
        frustumCulled={false}
        renderOrder={2}
      />
    </group>
  );
};
