'use client';

import { Canvas } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import type { EffectComposer } from 'postprocessing';
import { FrameGuard } from '../shared/FrameGuard';
import { readPalette } from '../shared/palette';
import { isSoftwareRenderer } from '../shared/renderer';
import { quietKnownNotices } from '../shared/threeConsole';
import { useStages } from '../shared/useStages';
import { Warmup } from '../shared/Warmup';
import { Bolts } from './Bolts';
import { CameraRig } from './CameraRig';
import { useTrenchModules } from './hooks/useTrenchModules';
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

quietKnownNotices();

export const TrenchScene = ({ quality, paused, journey }: TrenchSceneProps) => {
  const [palette] = useState(readPalette);
  const flightRef = useRef(createFlight());
  const [slow, setSlow] = useState(false);
  const [warm, setWarm] = useState(false);
  const [created, setCreated] = useState(false);
  // The parts of the scene come in turns after the canvas, each in a turn of its own.
  const stage = useStages(created, 5);
  const composer = useRef<EffectComposer>(null);
  // Without a GPU every pixel is drawn on the CPU: a quarter of them is plenty for a backdrop.
  const [software, setSoftware] = useState(false);
  const high = quality === 'high' && !slow;
  const detail = high ? 'high' : 'low';

  const modules = useTrenchModules(detail);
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

  // The canvas waits for the trench, so that the scene never shows up half built.
  if (!modules) return null;

  return (
    <Canvas
      flat
      className={trenchSceneStyles()}
      dpr={high ? [1, 1.5] : software ? 0.5 : 1}
      frameloop={paused || !warm ? 'never' : 'demand'}
      gl={{ antialias: high, alpha: false }}
      camera={{ position: [0, course.height, 0], fov: course.fov, near: 0.1, far: 420 }}
      onCreated={({ gl }) => {
        setCreated(true);
        if (!isSoftwareRenderer(gl.getContext())) return;
        setSoftware(true);
        setSlow(true);
      }}
    >
      <color attach="background" args={[palette.void]} />
      <fog attach="fog" args={[palette.void, 12, 165]} />
      <CameraRig journey={journey} flightRef={flightRef} paused={paused} brisk={slow} />
      {stage >= 1 && (
        <>
          {/* The same object on every render: the sky and the shot rebuild themselves for a new one. */}
          <Sky stars={high ? 700 : 350} colors={colors} />
          <Streaks flightRef={flightRef} count={high ? 160 : 90} color={colors.hot} />
        </>
      )}
      {stage >= 2 && (
        <Trench modules={modules} flightRef={flightRef} slots={high ? 4 : 3} colors={colors} />
      )}
      {stage >= 3 && (
        <>
          <Turrets colors={colors} />
          <Target journey={journey} colors={colors} />
        </>
      )}
      {stage >= 4 && (
        <>
          <Bolts
            flightRef={flightRef}
            colors={{ laser: colors.laser, spark: colors.hot }}
            firing={!software}
          />
          <Shot journey={journey} flightRef={flightRef} colors={colors} />
        </>
      )}
      {stage >= 5 && high && <TrenchEffects flightRef={flightRef} composer={composer} />}
      {stage >= 5 && high && (
        <FrameGuard
          onSlow={() => {
            setSlow(true);
          }}
        />
      )}
      {stage >= 5 && (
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
