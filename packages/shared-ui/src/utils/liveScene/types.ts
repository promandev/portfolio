import type { LiveQuality } from './hooks/useRenderQuality';

export type LiveRenderState = {
  quality: LiveQuality;
  paused: boolean;
};
