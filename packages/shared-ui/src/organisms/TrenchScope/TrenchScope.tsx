'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { trenchScopeStyles } from './TrenchScope.styles';
import type { TrenchScopeProps } from './TrenchScope.types';
import { markerAt, pointsOf, rangeLeft, scope, trench } from './utils/corridor';

const pad = (value: number, size: number) => String(value).padStart(size, '0');
const viewBox = `0 0 ${String(scope.width)} ${String(scope.height)}`;
const [centreX, centreY] = trench.end.centre;
const sightAt = `translate(${centreX.toFixed(1)} ${centreY.toFixed(1)})`;
// Ribs far down the trench fade, the way the scene fades into the haze.
const fade = (index: number) => 1 - index * 0.07;

// Moves one of the marker's lines to its share of the way across the scope.
const place = (node: HTMLSpanElement | null, share: number) => {
  if (node) node.style.left = `${(share * 100).toFixed(2)}%`;
};

const subscribeScroll = (notify: () => void) => {
  window.addEventListener('scroll', notify, { passive: true });
  window.addEventListener('resize', notify);
  return () => {
    window.removeEventListener('scroll', notify);
    window.removeEventListener('resize', notify);
  };
};
// The first view needs no way back to the top; the instrument comes in once it is left behind.
const pastFirstView = () => window.scrollY > window.innerHeight * 0.5;
// The scope is a flight instrument: it lights up while the page moves and goes dark this long after
// it stops, so it never sits over text the visitor has stopped to read.
const afterglow = 1400;

// The instrument in the corner: from laptops up, a scope with the whole trench, a red upright line
// on each wall that travels from the mouth to the end wall as the visitor goes down the page, and
// the range left to the target, shown while the page scrolls; on every screen, the way back to the
// top. The scope is decoration and is hidden from assistive technology; the button is a real one.
// The marker and the readouts are written through refs, so scrolling never re-renders anything.
export const TrenchScope = ({
  journey,
  stages,
  stageLabel,
  rangeLabel,
  lockedLabel,
  backToTopLabel,
  topTarget,
}: TrenchScopeProps) => {
  const shown = useSyncExternalStore(subscribeScroll, pastFirstView, () => false);
  const left = useRef<HTMLSpanElement>(null);
  const right = useRef<HTMLSpanElement>(null);
  const sight = useRef<SVGGElement>(null);
  const stageText = useRef<HTMLSpanElement>(null);
  const nameText = useRef<HTMLSpanElement>(null);
  const rangeText = useRef<HTMLSpanElement>(null);
  const rungs = useRef<(HTMLSpanElement | null)[]>([]);
  const screen = useRef<HTMLDivElement>(null);
  const styles = trenchScopeStyles();

  useEffect(() => {
    let timer = 0;
    const wake = () => {
      screen.current?.setAttribute('data-active', 'true');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        screen.current?.setAttribute('data-active', 'false');
      }, afterglow);
    };

    window.addEventListener('scroll', wake, { passive: true });
    return () => {
      window.removeEventListener('scroll', wake);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const draw = () => {
      const progress = journey.getProgress();
      const locked = journey.isLocked();
      const stage = Math.min(stages.length - 1, journey.getStage());
      const [onLeft, onRight] = markerAt(progress);

      place(left.current, onLeft);
      place(right.current, onRight);
      sight.current?.setAttribute('data-locked', String(locked));

      if (stageText.current) {
        stageText.current.textContent = `${stageLabel} ${pad(stage + 1, 2)}/${pad(stages.length, 2)}`;
        stageText.current.hidden = locked;
      }
      if (nameText.current) {
        nameText.current.textContent = locked ? lockedLabel : (stages[stage] ?? '');
        nameText.current.setAttribute('data-locked', String(locked));
      }
      if (rangeText.current) rangeText.current.textContent = pad(rangeLeft(progress), 4);
      rungs.current.forEach((rung, index) => {
        const state = index < stage ? 'past' : index === stage ? 'here' : 'ahead';
        rung?.setAttribute('data-state', state);
      });
    };

    draw();
    return journey.subscribe(draw);
  }, [journey, stages, stageLabel, lockedLabel]);

  const backToTop = () => {
    const smooth = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    document.getElementById(topTarget)?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'instant' });
  };

  return (
    <div data-shown={shown} data-trench-scope="" className={styles.root()}>
      <div ref={screen} aria-hidden="true" data-active="false" className={styles.screen()}>
        <p className={styles.top()}>
          <span ref={stageText} />
          <span ref={nameText} className={styles.name()} />
        </p>
        <svg viewBox={viewBox} className={styles.view()} focusable="false">
          {trench.edges.map(([from, to]) => (
            <line
              key={pointsOf([from, to])}
              x1={from[0].toFixed(1)}
              y1={from[1].toFixed(1)}
              x2={to[0].toFixed(1)}
              y2={to[1].toFixed(1)}
              className={styles.edge()}
            />
          ))}
          {trench.frames.map((frame, index) => (
            <polyline
              key={pointsOf(frame)}
              points={pointsOf(frame)}
              opacity={fade(index)}
              className={styles.frame()}
            />
          ))}
          <polygon points={pointsOf(trench.end.points)} className={styles.endWall()} />
          <g ref={sight} transform={sightAt} className={styles.sight()}>
            <circle r="3.2" />
            <path d="M-10 -6V-10H-6M6 -10H10V-6M10 6V10H6M-6 10H-10V6M-14 0H-8M8 0H14M0 -14V-8M0 8V14" />
          </g>
        </svg>
        <span ref={left} className={styles.here()} />
        <span ref={right} className={styles.here()} />
        <span className={styles.scan()} />
        <div className={styles.bottom()}>
          <p className={styles.range()}>
            {rangeLabel}
            <span ref={rangeText} className={styles.digits()} />
          </p>
          <span className={styles.ladder()}>
            {stages.map((stage, index) => (
              <span
                key={stage}
                ref={(node) => {
                  rungs.current[index] = node;
                }}
                className={styles.rung()}
              />
            ))}
          </span>
        </div>
      </div>
      <button type="button" onClick={backToTop} className={styles.button()}>
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" className={styles.arrow()}>
          <path
            d="M8 13V3M3.5 7.5 8 3l4.5 4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
        </svg>
        <span className={styles.label()}>{backToTopLabel}</span>
      </button>
    </div>
  );
};
