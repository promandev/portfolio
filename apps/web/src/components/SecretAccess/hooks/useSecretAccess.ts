'use client';

import { useEffect, useRef } from 'react';
import { isShortcut, secretWord, typed } from '../secret';

const isWriting = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.matches('input, textarea, select'));

export const useSecretAccess = (onAccess: () => void) => {
  const recent = useRef('');

  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      if (isWriting(event.target)) return;
      if (isShortcut(event)) {
        event.preventDefault();
        onAccess();
        return;
      }
      recent.current = typed(recent.current, event);
      if (recent.current === secretWord) {
        recent.current = '';
        onAccess();
      }
    };

    window.addEventListener('keydown', listen);
    return () => {
      window.removeEventListener('keydown', listen);
    };
  }, [onAccess]);
};
