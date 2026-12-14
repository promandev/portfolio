'use client';

import { Canvas } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import { FrameGuard } from '../shared/FrameGuard';
import { readPalette } from '../shared/palette';
import { isSoftwareRenderer } from '../shared/renderer';
import { quietKnownNotices } from '../shared/threeConsole';
import { Bolts } from './Bolts';
import { CameraRig } from './CameraRig';
import { Shot } from './Shot';
import { Sky } from './Sky';
import { Streaks } from './Streaks';
import { Target } from './Target';
import { Trench } from './Trench';
import { TrenchEffects } from './TrenchEffects';
import { Turrets } from './Turrets';
import type { TrenchSceneProps } from './TrenchScene.types';
import { trenchSceneStyles } from './TrenchScene.styles';
import { createFlight } from './utils/flight';
import { flight as course } from './utils/path';
import { buildModule, trench } from './utils/trench';

quietKnownNotices();

export const TrenchScene = ({ quality, paused, journey }: TrenchSceneProps) => {
  const [palette] = useState(readPalette);
  const flightRef = useRef(createFlight());
  const [slow, setSlow] = useState(false);
  // Without a GPU every pixel is drawn on the CPU: a quarter of them is plenty for a backdrop.
  const [software, setSoftware] = useState(false);
  const high = quality === 'high' && !slow;
  const detail = high ? 'high' : 'low';

  const modules = useMemo(
    () => Array.from({ length: trench.variants }, (_, variant) => buildModule(variant, detail)),
    [detail],
  );
  const colors = useMemo(
    () => ({
      hull: palette.surface,
      edge: palette.amber,
      lamp: palette.amber,
      hot: palette.amberInk,
      star: palette.star,
      lock: palette.accent,
      laser: palette.signalGreen,
    }),
    [palette],
  );

  return (
    <Canvas
      flat
      className={trenchSceneStyles()}
      dpr={high ? [1, 1.5] : software ? 0.5 : 1}
      frameloop={paused ? 'never' : 'demand'}
      gl={{ antialias: high, alpha: false }}
      camera={{ position: [0, course.height, 0], fov: course.fov, near: 0.1, far: 420 }}
      onCreated={({ gl }) => {
        if (!isSoftwareRenderer(gl.getContext())) return;
        setSoftware(true);
        setSlow(true);
      }}
    >
      <color attach="background" args={[palette.void]} />
      <fog attach="fog" args={[palette.void, 12, 165]} />
      <CameraRig journey={journey} flightRef={flightRef} paused={paused} brisk={slow} />
      {/* The same object on every render: the sky and the shot rebuild themselves for a new one. */}
      <Sky stars={high ? 700 : 350} colors={colors} />
      <Trench modules={modules} flightRef={flightRef} slots={high ? 4 : 3} colors={colors} />
      <Streaks flightRef={flightRef} count={high ? 160 : 90} color={colors.hot} />
      <Turrets colors={colors} />
      <Bolts
        flightRef={flightRef}
        colors={{ laser: colors.laser, spark: colors.hot }}
        firing={!software}
      />
      <Target journey={journey} colors={colors} />
      <Shot journey={journey} flightRef={flightRef} colors={colors} />
      {high && <TrenchEffects flightRef={flightRef} />}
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
