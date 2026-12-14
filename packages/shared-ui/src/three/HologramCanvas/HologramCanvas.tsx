'use client';

import { Canvas } from '@react-three/fiber';
import { useState } from 'react';
import { Effects } from '../shared/Effects';
import { FrameGuard } from '../shared/FrameGuard';
import { readPalette } from '../shared/palette';
import { isSoftwareRenderer } from '../shared/renderer';
import { quietKnownNotices } from '../shared/threeConsole';
import { DepthFade } from './DepthFade';
import type { HologramCanvasProps } from './HologramCanvas.types';
import { Parallax } from './Parallax';
import { Planet } from './Planet';
import { Starfield } from './Starfield';

quietKnownNotices();

export const HologramCanvas = ({ quality, paused }: HologramCanvasProps) => {
  const [palette] = useState(readPalette);
  const [slow, setSlow] = useState(false);
  const high = quality === 'high' && !slow;

  return (
    <Canvas
      flat
      dpr={high ? [1, 1.5] : 1}
      frameloop={paused ? 'demand' : 'always'}
      gl={{ antialias: high, alpha: false }}
      camera={{ position: [0, 0, 10], fov: 45 }}
      style={{ pointerEvents: 'none' }}
      onCreated={({ gl }) => {
        if (isSoftwareRenderer(gl.getContext())) setSlow(true);
      }}
    >
      <color attach="background" args={[palette.void]} />
      <DepthFade color={palette.void} />
      <Parallax depth={1.1}>
        <Starfield count={high ? 1400 : 450} color={palette.star} />
      </Parallax>
      <Parallax depth={0.35}>
        <Planet palette={palette} steps={high ? 64 : 40} />
      </Parallax>
      {high && <Effects />}
      {high && (
        <FrameGuard
          onSlow={() => {
            setSlow(true);
          }}
        />
      )}
    </Canvas>
  );
};
