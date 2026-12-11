import { useSyncExternalStore } from 'react';

export type LiveQuality = 'low' | 'high';
export type RenderQuality = 'off' | LiveQuality;

type NavigatorHints = Navigator & {
  connection?: { saveData?: boolean };
  deviceMemory?: number;
};

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)');

export const detectQuality = (): RenderQuality => {
  const hints = navigator as NavigatorHints;
  const unwanted = reducedMotion().matches || hints.connection?.saveData;
  // Only the cheap check here: creating a context to probe it can block the page for a second.
  if (unwanted || !('WebGL2RenderingContext' in window)) return 'off';

  const touch = window.matchMedia('(pointer: coarse)').matches;
  // On a phone the plates cover the sky, so the scene is not worth its download. The shorter side of
  // the screen tells phones from tablets whichever way they are held.
  if (touch && Math.min(window.screen.width, window.screen.height) < 600) return 'off';

  const modest = touch || navigator.hardwareConcurrency <= 4 || (hints.deviceMemory ?? 8) <= 4;

  return modest ? 'low' : 'high';
};

const subscribe = (onChange: () => void) => {
  const query = reducedMotion();
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
};

export const useRenderQuality = () =>
  useSyncExternalStore<RenderQuality>(subscribe, detectQuality, () => 'off');
