import { useEffect, useState } from 'react';
import type { RenderQuality } from './useRenderQuality';

const interactions = ['pointerdown', 'pointermove', 'keydown', 'scroll'] as const;

const onFirstInteraction = (start: () => void) => {
  for (const name of interactions) window.addEventListener(name, start, { passive: true });

  return () => {
    for (const name of interactions) window.removeEventListener(name, start);
  };
};

const onceLoadedAndIdle = (start: () => void) => {
  const supportsIdle = 'requestIdleCallback' in window;
  let handle = 0;
  const schedule = () => {
    handle = supportsIdle
      ? window.requestIdleCallback(start, { timeout: 2000 })
      : window.setTimeout(start, 200);
  };

  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });

  return () => {
    window.removeEventListener('load', schedule);
    if (supportsIdle) window.cancelIdleCallback(handle);
    else window.clearTimeout(handle);
  };
};

// The 3D never competes with the first paint. Tablets and modest machines also keep their data and
// processor until the visitor shows they are staying, by touching, scrolling or typing.
export const useDeferredStart = (quality: RenderQuality) => {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (quality === 'off' || started) return;

    const start = () => {
      setStarted(true);
    };
    return quality === 'low' ? onFirstInteraction(start) : onceLoadedAndIdle(start);
  }, [quality, started]);

  return quality !== 'off' && started;
};
