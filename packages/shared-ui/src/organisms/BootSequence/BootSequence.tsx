'use client';

import type { AnimationEvent } from 'react';
import { Button } from '../../atoms/Button';
import { HudFrame } from '../HudFrame';
import { bootSequenceStyles } from './BootSequence.styles';
import type { BootSequenceProps } from './BootSequence.types';
import { useBootDismissal } from './hooks/useBootDismissal';
import { InlineScript } from './InlineScript';
import { BOOT_ELEMENT_ID, bootSkipScript } from './utils/bootSession';

export const BootSequence = ({ title, systems, onlineLabel, skipLabel }: BootSequenceProps) => {
  const { ref, dismiss } = useBootDismissal();
  const styles = bootSequenceStyles();

  const onAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) dismiss();
  };

  return (
    <>
      <div
        ref={ref}
        id={BOOT_ELEMENT_ID}
        className={styles.overlay()}
        onAnimationEnd={onAnimationEnd}
        suppressHydrationWarning
      >
        <HudFrame as="div" className={styles.plate()}>
          <p className={styles.title()}>{title}</p>
          <ul aria-hidden="true" className={styles.systems()}>
            {systems.map((system) => (
              <li key={system.key} className={styles.system()}>
                <span>{system.label}</span>
                <span data-status className={styles.status()}>
                  <span className={styles.lamp()} />
                  {onlineLabel}
                </span>
              </li>
            ))}
          </ul>
          <Button className={styles.skip()} onClick={dismiss}>
            {skipLabel}
          </Button>
        </HudFrame>
      </div>
      <InlineScript html={bootSkipScript} />
    </>
  );
};
