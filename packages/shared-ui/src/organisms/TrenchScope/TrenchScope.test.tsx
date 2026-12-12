import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createJourney } from '../../utils/journey';
import { TrenchScope } from './TrenchScope';
import { corridor, rangeLeft, scope, wallLines } from './utils/corridor';

const props = {
  stages: ['Proyectos', 'Trayectoria', 'Arsenal', 'Contacto'],
  stageLabel: 'Tramo',
  rangeLabel: 'Dist',
  lockedLabel: 'Objetivo fijado',
  backToTopLabel: 'Volver arriba',
  topTarget: 'content',
};

const scrollTo = (top: number) => {
  Object.defineProperty(window, 'scrollY', { configurable: true, value: top });
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
};

afterEach(() => {
  scrollTo(0);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('TrenchScope', () => {
  it('keeps the scope from assistive technology and offers a real way back to the top', () => {
    const { container } = render(<TrenchScope journey={createJourney()} {...props} />);

    const scopeScreen = container.querySelector('[aria-hidden="true"]');
    expect(scopeScreen).not.toBeNull();
    expect(scopeScreen?.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Volver arriba' })).toBeInTheDocument();
  });

  it('comes in once the first view is left behind', () => {
    const { container } = render(<TrenchScope journey={createJourney()} {...props} />);
    const root = container.firstElementChild;
    expect(root).toHaveAttribute('data-shown', 'false');

    scrollTo(window.innerHeight);
    expect(root).toHaveAttribute('data-shown', 'true');
  });

  it('lights the scope while the page scrolls and lets it go dark once it stops', () => {
    vi.useFakeTimers();
    const { container } = render(<TrenchScope journey={createJourney()} {...props} />);
    const scopeScreen = container.querySelector('[aria-hidden="true"]');
    expect(scopeScreen).toHaveAttribute('data-active', 'false');

    scrollTo(window.innerHeight);
    expect(scopeScreen).toHaveAttribute('data-active', 'true');

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(scopeScreen).toHaveAttribute('data-active', 'false');
    vi.useRealTimers();
  });

  it('follows the journey without rendering again', () => {
    const journey = createJourney();
    const { container } = render(<TrenchScope journey={journey} {...props} />);
    expect(container).toHaveTextContent('Tramo 01/04');
    expect(container).toHaveTextContent('Proyectos');
    expect(container).toHaveTextContent('Dist0640');

    act(() => {
      journey.setProgress(0.5);
      journey.setStage(2);
    });
    expect(container).toHaveTextContent('Tramo 03/04');
    expect(container).toHaveTextContent('Arsenal');
    expect(container).toHaveTextContent('Dist0320');
    const states = [...container.querySelectorAll('[data-state]')].map((rung) =>
      rung.getAttribute('data-state'),
    );
    expect(states).toEqual(['past', 'past', 'here', 'ahead']);

    act(() => {
      journey.setProgress(1);
      journey.setLocked(true);
    });
    expect(container).toHaveTextContent('Objetivo fijado');
    expect(container).toHaveTextContent('Dist0000');
  });

  it('moves the focus to the top of the page and scrolls back there, at once if motion is reduced', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const top = document.createElement('main');
    top.id = 'content';
    top.tabIndex = -1;
    document.body.append(top);

    render(<TrenchScope journey={createJourney()} {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Volver arriba' }));

    expect(document.activeElement).toBe(top);
    expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
    top.remove();
  });
});

describe('corridor', () => {
  it('brings the markers closer as the page scrolls and drops the ones already passed', () => {
    const start = corridor(0);
    const later = corridor(0.3);
    expect(start.frames).toHaveLength(scope.run / scope.spacing);
    expect(later.frames.length).toBeLessThan(start.frames.length);
    expect(later.frames[0]?.depth).toBeGreaterThan(scope.lead);
  });

  it('marks where the visitor is with upright lines on both walls that stream past', () => {
    for (let progress = 0; progress <= 1; progress += 0.01) {
      const view = corridor(progress);
      expect(view.here.length).toBeGreaterThan(0);
      expect(view.here.length).toBeLessThanOrEqual(wallLines);
      for (const [top, bottom] of view.here) {
        expect(top[0]).toBeCloseTo(bottom[0]);
        expect(top[1]).toBeLessThan(bottom[1]);
      }
      const sides = view.here.map(([top]) => Math.sign(top[0] - scope.width / 2));
      expect(new Set(sides)).toEqual(new Set([-1, 1]));
    }

    // The deepest line on the right wall is the one nearest the middle; a little more scroll
    // brings it closer, so it moves out towards the edge.
    const deepestOnTheRight = (progress: number) =>
      Math.min(
        ...corridor(progress)
          .here.map(([top]) => top[0])
          .filter((x) => x > scope.width / 2),
      );
    expect(deepestOnTheRight(0.491)).toBeGreaterThan(deepestOnTheRight(0.49));
  });

  it('grows the end wall towards the end', () => {
    expect(corridor(1).end.size).toBeGreaterThan(corridor(0).end.size * 5);
  });

  it('counts the range down to nothing and keeps out of range progress inside the run', () => {
    expect(rangeLeft(0)).toBe(scope.run);
    expect(rangeLeft(1)).toBe(0);
    expect(rangeLeft(2)).toBe(0);
    expect(rangeLeft(-1)).toBe(scope.run);
  });
});
