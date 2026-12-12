import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createJourney } from '../../utils/journey';
import { TrenchScope } from './TrenchScope';
import { markerAt, rangeLeft, scope, trench } from './utils/corridor';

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

describe('the scope', () => {
  const middle = scope.width / 2;

  it('draws the whole trench still, its ribs closing in on the end wall', () => {
    expect(trench.frames).toHaveLength(scope.stretches - 1);
    const widths = trench.frames.map((frame) => (frame.at(-1)?.[0] ?? 0) - (frame[0]?.[0] ?? 0));
    widths.forEach((width, index) => {
      expect(width).toBeLessThan(widths[index - 1] ?? Infinity);
    });
    const [corner, , opposite] = trench.end.points;
    expect((opposite?.[0] ?? 0) - (corner?.[0] ?? 0)).toBeLessThan(widths.at(-1) ?? 0);
  });

  it('marks where the visitor is with one upright line through each wall', () => {
    for (let progress = 0; progress <= 1; progress += 0.05) {
      const [left, right] = markerAt(progress);
      expect(left).toBeGreaterThan(0);
      expect(left).toBeLessThan(0.5);
      expect(right).toBeCloseTo(1 - left);
    }
  });

  it('moves the marker steadily from the mouth, where the trench is widest, to the end wall', () => {
    const reach = (progress: number) => markerAt(progress)[1] * scope.width - middle;
    expect(reach(0)).toBeCloseTo(scope.widest);
    expect(reach(1)).toBeCloseTo(scope.narrowest);
    expect(reach(0.25) - reach(0.5)).toBeCloseTo(reach(0.75) - reach(1));
    expect(reach(-1)).toBeCloseTo(reach(0));
    expect(reach(2)).toBeCloseTo(reach(1));
    expect(markerAt(1)[1] * scope.width).toBeCloseTo(trench.end.points[1]?.[0] ?? 0);
  });

  it('counts the range down to nothing and keeps out of range progress inside the run', () => {
    expect(rangeLeft(0)).toBe(scope.run);
    expect(rangeLeft(1)).toBe(0);
    expect(rangeLeft(2)).toBe(0);
    expect(rangeLeft(-1)).toBe(scope.run);
  });
});
