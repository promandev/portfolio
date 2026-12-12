'use client';

import { useRef } from 'react';
import { VisuallyHidden } from '../VisuallyHidden';
import { useScramble } from './hooks/useScramble';
import { useScrambleTriggers } from './hooks/useScrambleTriggers';
import { scrambleTextStyles } from './ScrambleText.styles';
import type { ScrambleTextProps } from './ScrambleText.types';
import { splitWords } from './utils/utils';

export const ScrambleText = ({
  text,
  duration,
  playOnView = true,
  playOnInteraction = true,
  ...props
}: ScrambleTextProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const { frame, play } = useScramble(text, duration);
  const styles = scrambleTextStyles();

  useScrambleTriggers(ref, play, { onView: playOnView, onInteraction: playOnInteraction });

  const frames = frame === null ? [] : splitWords(frame);

  return (
    <span ref={ref} {...props}>
      {frame === null ? (
        text
      ) : (
        <>
          <VisuallyHidden>{text}</VisuallyHidden>
          <span aria-hidden="true">
            {splitWords(text).map((part, index) =>
              part.trim() === '' ? (
                part
              ) : (
                <span key={index} className={styles.word()}>
                  <span className={styles.sizer()}>{part}</span>
                  <span className={styles.frame()}>{frames[index]}</span>
                </span>
              ),
            )}
          </span>
        </>
      )}
    </span>
  );
};
