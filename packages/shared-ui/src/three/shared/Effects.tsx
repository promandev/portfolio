import { Bloom, EffectComposer, Scanline } from '@react-three/postprocessing';
import type { EffectComposer as Composer } from 'postprocessing';
import type { Ref } from 'react';

export const Effects = ({ composer }: { composer?: Ref<Composer> }) => (
  <EffectComposer ref={composer} multisampling={4}>
    <Bloom intensity={0.55} luminanceThreshold={0.18} luminanceSmoothing={0.2} mipmapBlur />
    <Scanline density={1.1} opacity={0.14} />
  </EffectComposer>
);
