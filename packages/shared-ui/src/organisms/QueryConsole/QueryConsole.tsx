'use client';

import { useRef, useSyncExternalStore } from 'react';
import { VisuallyHidden } from '../../atoms/VisuallyHidden';
import { ConsolePanel } from './ConsolePanel';
import { queryConsoleStyles } from './QueryConsole.styles';
import type { QueryConsoleProps } from './QueryConsole.types';

const subscribeScroll = (notify: () => void) => {
  window.addEventListener('scroll', notify, { passive: true });
  window.addEventListener('resize', notify);
  return () => {
    window.removeEventListener('scroll', notify);
    window.removeEventListener('resize', notify);
  };
};
// True on the first view of a page that has somewhere else to go.
const onFirstView = () =>
  window.scrollY <= window.innerHeight * 0.5 &&
  document.documentElement.scrollHeight > window.innerHeight * 1.5;

// A terminal in the corner: a toggle, and the panel where questions and answers pile up.
export const QueryConsole = (props: QueryConsoleProps) => {
  const toggle = useRef<HTMLButtonElement>(null);
  const firstView = useSyncExternalStore(subscribeScroll, onFirstView, () => false);
  const styles = queryConsoleStyles();
  const { open, onOpen, onClose, toggleLabel } = props;

  return (
    <>
      <button
        ref={toggle}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        data-console-toggle=""
        data-first-view={firstView}
        onClick={open ? onClose : onOpen}
        className={styles.toggle()}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" className={styles.icon()}>
          <path
            d="M2.5 3.5 7 8l-4.5 4.5M8.5 12.5h5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
        </svg>
        <VisuallyHidden>{toggleLabel}</VisuallyHidden>
      </button>
      {open && <ConsolePanel {...props} toggle={toggle} />}
    </>
  );
};
