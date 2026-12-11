import { useCallback, useEffect, useRef, useState } from 'react';
import { scrambleFrame } from '../utils/utils';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const useScramble = (text: string, duration = 600) => {
  const [frame, setFrame] = useState<string | null>(null);
  const request = useRef(0);

  const stop = useCallback(() => {
    cancelAnimationFrame(request.current);
    request.current = 0;
    setFrame(null);
  }, []);

  const play = useCallback(() => {
    if (request.current !== 0 || prefersReducedMotion()) return;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = (now - start) / duration;
      if (progress >= 1) {
        stop();
        return;
      }
      setFrame(scrambleFrame(text, progress));
      request.current = requestAnimationFrame(tick);
    };

    request.current = requestAnimationFrame(tick);
  }, [text, duration, stop]);

  useEffect(() => stop, [stop, text]);

  return { frame, play };
};
