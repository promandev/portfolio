import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';

type FrameGuardProps = { onSlow: () => void };

const sample = { seconds: 2, minimumFps: 40, resumeGap: 1.5 };

// Watches the first seconds of animation and reports a device that cannot keep up.
export const FrameGuard = ({ onSlow }: FrameGuardProps) => {
  const measured = useRef({ frames: 0, seconds: 0, done: false });

  useFrame((_, delta) => {
    const total = measured.current;
    if (total.done || delta > sample.resumeGap) return;

    total.frames += 1;
    total.seconds += delta;
    if (total.seconds < sample.seconds) return;

    total.done = true;
    if (total.frames / total.seconds < sample.minimumFps) onSlow();
  });

  return null;
};
