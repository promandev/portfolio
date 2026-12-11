import { Bloom, EffectComposer, Scanline } from '@react-three/postprocessing';

export const Effects = () => (
  <EffectComposer multisampling={4}>
    <Bloom intensity={0.55} luminanceThreshold={0.18} luminanceSmoothing={0.2} mipmapBlur />
    <Scanline density={1.1} opacity={0.14} />
  </EffectComposer>
);
