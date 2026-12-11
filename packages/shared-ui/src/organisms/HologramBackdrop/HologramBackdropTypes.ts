import type { ReactNode } from 'react';
import type { LiveRenderState } from '../../utils/liveScene';

export type { LiveRenderState };

export type HologramBackdropProps = {
  renderLive?: (state: LiveRenderState) => ReactNode;
};
