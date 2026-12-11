import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
  getSoundPreference,
  setSoundPreference,
  subscribeSoundPreference,
} from '../utils/preference';
import { playFromGesture, playIfRunning } from '../utils/synth';

const controlFor = (target: EventTarget | null) => {
  const control = target instanceof Element ? target.closest('a[href], button, summary') : null;
  return control?.hasAttribute('data-sound-toggle') ? null : control;
};

export const useTacticalSound = () => {
  const enabled = useSyncExternalStore(subscribeSoundPreference, getSoundPreference, () => false);

  useEffect(() => {
    if (!enabled) return;

    const onPointerOver = (event: PointerEvent) => {
      const control = controlFor(event.target);
      if (!control || event.pointerType !== 'mouse') return;
      if (event.relatedTarget instanceof Node && control.contains(event.relatedTarget)) return;
      playIfRunning('hover');
    };
    const onClick = (event: MouseEvent) => {
      if (controlFor(event.target)) playFromGesture('press');
    };

    document.addEventListener('pointerover', onPointerOver);
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('click', onClick);
    };
  }, [enabled]);

  const toggle = useCallback(() => {
    const next = !getSoundPreference();
    setSoundPreference(next);
    if (next) playFromGesture('on');
  }, []);

  return { enabled, toggle };
};
