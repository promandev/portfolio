'use client';

import { HologramBackdrop } from '@portfolio/shared-ui';
import dynamic from 'next/dynamic';

// three.js is large: it is fetched only when this device is going to draw the scene.
const HologramCanvas = dynamic(
  () => import('@portfolio/shared-ui/three').then((module) => module.HologramCanvas),
  { ssr: false },
);

export const Backdrop = () => (
  <HologramBackdrop renderLive={(state) => <HologramCanvas {...state} />} />
);
