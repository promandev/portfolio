import type { ReactNode } from 'react';
import type { LiveRenderState } from '../../utils/liveScene';

export type TrenchBackdropProps = {
  // Draws the live scene. The backdrop decides when, and at which quality, it is worth loading.
  renderLive?: (state: LiveRenderState) => ReactNode;
};
