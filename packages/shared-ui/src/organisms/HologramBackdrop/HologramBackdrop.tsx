'use client';

import { useRef } from 'react';
import {
  LiveBoundary,
  useDeferredStart,
  useRenderActivity,
  useRenderQuality,
} from '../../utils/liveScene';
import { hologramBackdropStyles } from './HologramBackdrop.styles';
import type { HologramBackdropProps } from './HologramBackdrop.types';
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
