'use client';

import { Canvas } from '@react-three/fiber';
import type { EffectComposer } from 'postprocessing';
import { useRef, useState } from 'react';
import { Effects } from '../shared/Effects';
import { FrameGuard } from '../shared/FrameGuard';
import { readPalette } from '../shared/palette';
import { isSoftwareRenderer } from '../shared/renderer';
import { quietKnownNotices } from '../shared/threeConsole';
import { useStages } from '../shared/useStages';
import { Warmup } from '../shared/Warmup';
import { DepthFade } from './DepthFade';
import type { HologramCanvasProps } from './HologramCanvas.types';
import { Parallax } from './Parallax';
import { Planet } from './Planet';
import { Starfield } from './Starfield';

quietKnownNotices();

export const HologramCanvas = ({ quality, paused }: HologramCanvasProps) => {
  const [palette] = useState(readPalette);
  const [slow, setSlow] = useState(false);
  const [warm, setWarm] = useState(false);
  const [created, setCreated] = useState(false);
  // The parts of the scene come in turns after the canvas, each in a turn of its own.
  const stage = useStages(created, 3);
  const composer = useRef<EffectComposer>(null);
  const high = quality === 'high' && !slow;

  return (
    <Canvas
      flat
      dpr={high ? [1, 1.5] : 1}
      frameloop={!warm ? 'never' : paused ? 'demand' : 'always'}
      gl={{ antialias: high, alpha: false }}
      camera={{ position: [0, 0, 10], fov: 45 }}
      style={{ pointerEvents: 'none' }}
      onCreated={({ gl }) => {
        setCreated(true);
        if (isSoftwareRenderer(gl.getContext())) setSlow(true);
      }}
    >
      <color attach="background" args={[palette.void]} />
      <DepthFade color={palette.void} />
      {stage >= 1 && (
        <Parallax depth={1.1}>
          <Starfield count={high ? 1400 : 450} color={palette.star} />
        </Parallax>
      )}
      {stage >= 2 && (
        <Parallax depth={0.35}>
          <Planet palette={palette} steps={high ? 64 : 40} />
        </Parallax>
      )}
      {stage >= 3 && high && <Effects composer={composer} />}
      {stage >= 3 && high && (
        <FrameGuard
          onSlow={() => {
            setSlow(true);
          }}
        />
      )}
      {stage >= 3 && (
        <Warmup
          composer={high ? composer : undefined}
          onReady={() => {
            setWarm(true);
          }}
        />
      )}
    </Canvas>
  );
};
