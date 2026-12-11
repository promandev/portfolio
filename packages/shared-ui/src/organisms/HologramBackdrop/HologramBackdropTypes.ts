import type { ReactNode } from 'react';
import type { LiveQuality } from './hooks/useRenderQuality';

export type LiveRenderState = {
  quality: LiveQuality;
  paused: boolean;
};

export type HologramBackdropProps = {
  renderLive?: (state: LiveRenderState) => ReactNode;
};
