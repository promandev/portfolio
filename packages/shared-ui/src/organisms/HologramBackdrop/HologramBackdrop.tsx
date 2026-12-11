'use client';

import { useRef } from 'react';
import { hologramBackdropStyles } from './HologramBackdropStyles';
import type { HologramBackdropProps } from './HologramBackdropTypes';
import { useDeferredStart } from './hooks/useDeferredStart';
import { useRenderActivity } from './hooks/useRenderActivity';
import { useRenderQuality } from './hooks/useRenderQuality';
import { LiveBoundary } from './LiveBoundary';
import { StaticSky } from './StaticSky';

export const HologramBackdrop = ({ renderLive }: HologramBackdropProps) => {
  const stage = useRef<HTMLDivElement>(null);
  const quality = useRenderQuality();
  const started = useDeferredStart(quality);
  const active = useRenderActivity(stage);
  const styles = hologramBackdropStyles();

  return (
    <div aria-hidden="true">
      <div ref={stage} className={styles.stage()} />
      <div className={styles.layer()}>
        <StaticSky />
        {renderLive && started && quality !== 'off' && (
          <div className={styles.live()}>
            <LiveBoundary>{renderLive({ quality, paused: !active })}</LiveBoundary>
          </div>
        )}
      </div>
    </div>
  );
};
