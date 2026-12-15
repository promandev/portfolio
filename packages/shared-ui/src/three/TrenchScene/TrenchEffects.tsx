import { useFrame } from '@react-three/fiber';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Scanline,
  Vignette,
} from '@react-three/postprocessing';
import type { EffectComposer as Composer } from 'postprocessing';
import { useMemo, type Ref, type RefObject } from 'react';
import { Vector2 } from 'three';
import type { FlightState } from './utils/flight';

type TrenchEffectsProps = { flightRef: RefObject<FlightState>; composer?: Ref<Composer> };

// Glow on the lit edges, a faint scan of a sight, darker corners, and colour fringes that only
// appear at speed or in the shake of a hit.
export const TrenchEffects = ({ flightRef, composer }: TrenchEffectsProps) => {
  const fringe = useMemo(() => new Vector2(0, 0), []);

  useFrame(() => {
    const flight = flightRef.current;
    const amount = Math.min(0.0035, flight.speed * 0.000025) + flight.shake * 0.004;
    fringe.set(amount, amount * 0.4);
  });

  return (
    <EffectComposer ref={composer} multisampling={4}>
      <Bloom intensity={0.95} luminanceThreshold={0.16} luminanceSmoothing={0.25} mipmapBlur />
      <ChromaticAberration offset={fringe} radialModulation={false} modulationOffset={0} />
      <Vignette offset={0.3} darkness={0.65} />
      <Scanline density={1.1} opacity={0.1} />
    </EffectComposer>
  );
};
