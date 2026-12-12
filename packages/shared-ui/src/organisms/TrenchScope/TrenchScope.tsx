'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { trenchScopeStyles } from './TrenchScope.styles';
import type { TrenchScopeProps } from './TrenchScope.types';
import { corridor, pointsOf, rangeLeft, scope, wallLines, type Point } from './utils/corridor';

const markers = Math.floor(scope.run / scope.spacing);
const pad = (value: number, size: number) => String(value).padStart(size, '0');
// Markers far down the trench fade, the way the scene fades into the haze.
const fade = (depth: number) => String(Math.min(1, Math.max(0.3, 1.25 - depth * 0.11)));

// Puts a line of the scope where it belongs, or hides it when there is nothing for it to draw.
const place = (node: SVGLineElement | null, line: readonly [Point, Point] | undefined) => {
  node?.setAttribute('visibility', line ? 'visible' : 'hidden');
  if (!node || !line) return;
  const [from, to] = line;
  node.setAttribute('x1', from[0].toFixed(1));
  node.setAttribute('y1', from[1].toFixed(1));
  node.setAttribute('x2', to[0].toFixed(1));
  node.setAttribute('y2', to[1].toFixed(1));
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

// The instrument in the corner: from laptops up, a scope with the trench ahead, red upright lines
// on the walls where the visitor is, and the range left to the target, shown while the page scrolls; on
// every screen, the way back to the top. The scope is decoration and is hidden from assistive
// technology; the button is a real one. The scope writes into the page through refs, so scrolling
// never re-renders it.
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
  const frames = useRef<(SVGPolylineElement | null)[]>([]);
  const edges = useRef<(SVGLineElement | null)[]>([]);
  const ticks = useRef<(SVGLineElement | null)[]>([]);
  const endWall = useRef<SVGPolygonElement>(null);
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
      const view = corridor(progress);

      frames.current.forEach((node, index) => {
        const frame = view.frames[index];
        node?.setAttribute('visibility', frame ? 'visible' : 'hidden');
        if (!node || !frame) return;
        node.setAttribute('points', pointsOf(frame.points));
        node.style.opacity = fade(frame.depth);
      });
      edges.current.forEach((node, index) => {
        place(node, view.edges[index]);
      });
      ticks.current.forEach((node, index) => {
        place(node, view.here[index]);
      });
      endWall.current?.setAttribute('points', pointsOf(view.end.points));
      const [x, y] = view.end.centre;
      const scale = Math.min(2, Math.max(0.4, view.end.size / 10));
      sight.current?.setAttribute(
        'transform',
        `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`,
      );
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
        <svg
          viewBox={`0 0 ${String(scope.width)} ${String(scope.height)}`}
          className={styles.view()}
          focusable="false"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <line
              key={index}
              ref={(node) => {
                edges.current[index] = node;
              }}
              className={styles.edge()}
            />
          ))}
          {Array.from({ length: markers }, (_, index) => (
            <polyline
              key={index}
              ref={(node) => {
                frames.current[index] = node;
              }}
              className={styles.frame()}
            />
          ))}
          {Array.from({ length: wallLines }, (_, index) => (
            <line
              key={index}
              ref={(node) => {
                ticks.current[index] = node;
              }}
              className={styles.here()}
            />
          ))}
          <polygon ref={endWall} className={styles.endWall()} />
          <g ref={sight} className={styles.sight()}>
            <circle r="3.2" />
            <path d="M-10 -6V-10H-6M6 -10H10V-6M10 6V10H6M-6 10H-10V6M-14 0H-8M8 0H14M0 -14V-8M0 8V14" />
          </g>
        </svg>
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
