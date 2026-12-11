import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { takeBootTurn } from '../utils/bootSession';

export const useBootDismissal = () => {
  const ref = useRef<HTMLDivElement>(null);
  const alreadySeen = useRef<boolean | null>(null);

  const dismiss = useCallback(() => {
    if (ref.current) ref.current.hidden = true;
  }, []);

  useLayoutEffect(() => {
    alreadySeen.current ??= takeBootTurn();
    if (alreadySeen.current) dismiss();
  }, [dismiss]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    // Focus is never trapped: moving it past the overlay closes it, so it cannot hide the focus.
    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Node && !ref.current?.contains(event.target)) dismiss();
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('focusin', onFocusIn);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [dismiss]);

  return { ref, dismiss };
};
