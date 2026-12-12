'use client';

import { useEffect, useRef } from 'react';
import { targetingHudStyles } from './TargetingHud.styles';
import type { TargetingHudProps } from './TargetingHud.types';

// The frame of the sight. It writes into the page through refs, so scrolling never re-renders it,
// and it is decoration only: it is hidden from assistive technology and takes no focus or clicks.
export const TargetingHud = ({ journey, lockedLabel }: TargetingHudProps) => {
  const root = useRef<HTMLDivElement>(null);
  const lock = useRef<HTMLParagraphElement>(null);
  const styles = targetingHudStyles();

  useEffect(() => {
    const show = () => {
      lock.current?.setAttribute('data-locked', String(journey.isLocked()));
      root.current?.style.setProperty('--horizon', `${String(journey.getHorizon() * 100)}%`);
    };

    show();
    return journey.subscribe(show);
  }, [journey]);

  return (
    <div ref={root} aria-hidden="true" className={styles.root()}>
      <i className={styles.corner({ place: 'topLeft' })} />
      <i className={styles.corner({ place: 'topRight' })} />
      <i className={styles.corner({ place: 'bottomLeft' })} />
      <i className={styles.corner({ place: 'bottomRight' })} />
      <i className={styles.rail({ side: 'left' })} />
      <i className={styles.rail({ side: 'right' })} />
      <p ref={lock} data-locked="false" className={styles.lock()}>
        {lockedLabel}
      </p>
    </div>
  );
};
