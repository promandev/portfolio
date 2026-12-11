'use client';

import { useTacticalSound } from './hooks/useTacticalSound';
import { soundToggleStyles } from './SoundToggleStyles';
import type { SoundToggleProps } from './SoundToggleTypes';
import { SpeakerIcon } from './SpeakerIcon';

export const SoundToggle = ({ label, className }: SoundToggleProps) => {
  const { enabled, toggle } = useTacticalSound();
  const styles = soundToggleStyles();

  return (
    <button
      type="button"
      aria-pressed={enabled}
      data-sound-toggle=""
      onClick={toggle}
      className={styles.button({ className })}
    >
      <SpeakerIcon muted={!enabled} className={styles.icon()} />
      <span className={styles.label()}>{label}</span>
      <span aria-hidden="true" className={styles.track()}>
        <span className={styles.knob()} />
      </span>
    </button>
  );
};
