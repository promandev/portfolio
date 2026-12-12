'use client';

import { Canvas } from '@react-three/fiber';
import { useState } from 'react';
import { Effects } from '../shared/Effects';
import { FrameGuard } from '../shared/FrameGuard';
import { readPalette } from '../shared/palette';
import { isSoftwareRenderer } from '../shared/renderer';
import { CameraRig } from './CameraRig';
import { Shot } from './Shot';
import { Target } from './Target';
import { Trench } from './Trench';
import type { TrenchSceneProps } from './TrenchScene.types';
import { trenchSceneStyles } from './TrenchScene.styles';

export const TrenchScene = ({ quality, paused, journey }: TrenchSceneProps) => {
  const [palette] = useState(readPalette);
  const [slow, setSlow] = useState(false);
  const high = quality === 'high' && !slow;

  return (
    <Canvas
      flat
      className={trenchSceneStyles()}
      dpr={high ? [1, 1.5] : 1}
      frameloop={paused ? 'never' : 'demand'}
      gl={{ antialias: high, alpha: false }}
      camera={{ position: [0, 0.2, 0], fov: 50, near: 0.1, far: 90 }}
      onCreated={({ gl }) => {
        if (isSoftwareRenderer(gl.getContext())) setSlow(true);
      }}
    >
      <color attach="background" args={[palette.void]} />
      <fog attach="fog" args={[palette.void, 4, 38]} />
      <Trench color={palette.amber} />
      <Target journey={journey} color={palette.accent} />
      <Shot journey={journey} color={palette.amberInk} />
      <CameraRig journey={journey} paused={paused} />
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
