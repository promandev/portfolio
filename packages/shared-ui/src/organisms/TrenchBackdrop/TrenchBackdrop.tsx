'use client';

import { useRef } from 'react';
import {
  LiveBoundary,
  useDeferredStart,
  useRenderActivity,
  useRenderQuality,
} from '../../utils/liveScene';
import { trenchBackdropStyles } from './TrenchBackdrop.styles';
import type { TrenchBackdropProps } from './TrenchBackdrop.types';
import { TrenchSky } from './TrenchSky';

// Its closest positioned ancestor has to be as tall as the page: the stage is what tells the
// backdrop whether the page is on screen.
export const TrenchBackdrop = ({ renderLive }: TrenchBackdropProps) => {
  const stage = useRef<HTMLDivElement>(null);
  const quality = useRenderQuality();
  const started = useDeferredStart(quality);
  const active = useRenderActivity(stage);
  const styles = trenchBackdropStyles();

  return (
    <div aria-hidden="true">
      <div ref={stage} className={styles.stage()} />
      <div className={styles.layer()}>
        <TrenchSky />
        {renderLive && started && quality !== 'off' && (
          <div className={styles.live()}>
            <LiveBoundary>{renderLive({ quality, paused: !active })}</LiveBoundary>
          </div>
        )}
      </div>
    </div>
  );
};
