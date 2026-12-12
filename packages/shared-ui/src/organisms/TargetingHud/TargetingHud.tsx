'use client';

import { useEffect, useRef } from 'react';
import { stretchAt } from '../../utils/journey';
import { targetingHudStyles } from './TargetingHud.styles';
import type { TargetingHudProps } from './TargetingHud.types';

const pad = (value: number, size: number) => String(value).padStart(size, '0');

// The frame of the sight. It writes into the page through refs, so scrolling never re-renders it,
// and it is decoration only: it is hidden from assistive technology and takes no focus or clicks.
export const TargetingHud = ({
  journey,
  stages,
  stageLabel,
  advanceLabel,
  lockedLabel,
}: TargetingHudProps) => {
  const root = useRef<HTMLDivElement>(null);
  const stageText = useRef<HTMLSpanElement>(null);
  const advanceText = useRef<HTMLSpanElement>(null);
  const lock = useRef<HTMLParagraphElement>(null);
  const styles = targetingHudStyles();

  useEffect(() => {
    const show = () => {
      const progress = journey.getProgress();
      const stage = stretchAt(progress, stages.length);
      if (stageText.current) {
        stageText.current.textContent = `${stageLabel} ${pad(stage + 1, 2)}/${pad(stages.length, 2)} · ${stages[stage] ?? ''}`;
      }
      if (advanceText.current) advanceText.current.textContent = pad(Math.round(progress * 100), 3);
      lock.current?.setAttribute('data-locked', String(journey.isLocked()));
      root.current?.style.setProperty('--horizon', `${String(journey.getHorizon() * 100)}%`);
    };

    show();
    return journey.subscribe(show);
  }, [journey, stages, stageLabel]);

  return (
    <div ref={root} aria-hidden="true" className={styles.root()}>
      <i className={styles.corner({ place: 'topLeft' })} />
      <i className={styles.corner({ place: 'topRight' })} />
      <i className={styles.corner({ place: 'bottomLeft' })} />
      <i className={styles.corner({ place: 'bottomRight' })} />
      <i className={styles.rail({ side: 'left' })} />
      <i className={styles.rail({ side: 'right' })} />
      <p className={styles.readout()}>
        <span ref={stageText} />
        {' · '}
        {advanceLabel} <span ref={advanceText} />
      </p>
      <p ref={lock} data-locked="false" className={styles.lock()}>
        {lockedLabel}
      </p>
    </div>
  );
};
