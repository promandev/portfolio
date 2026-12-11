import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ScrambleText } from './ScrambleText';

const text = 'Senior Full Stack Engineer';
let reducedMotion = false;
let enterView: () => void = () => undefined;

class FakeIntersectionObserver {
  constructor(callback: IntersectionObserverCallback) {
    enterView = () => {
      callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver,
      );
    };
  }
  observe = vi.fn();
  disconnect = vi.fn();
}

const visual = () => document.querySelector('[aria-hidden="true"]');

beforeEach(() => {
  reducedMotion = false;
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
  vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }));
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('ScrambleText', () => {
  it('renders plain text while idle', () => {
    render(<ScrambleText text={text} />);

    expect(screen.getByText(text)).toBeVisible();
    expect(visual()).toBeNull();
  });

  it('decodes on view while screen readers keep the real text', () => {
    render(<ScrambleText text={text} duration={300} />);

    act(() => {
      enterView();
      vi.advanceTimersByTime(50);
    });

    expect(screen.getByText(text, { selector: '.sr-only' })).toBeInTheDocument();
    expect(visual()).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(400);
    });

    expect(visual()).toBeNull();
    expect(screen.getByText(text)).toBeVisible();
  });

  it('decodes when its link is hovered or focused', () => {
    render(
      <a href="#projects">
        <ScrambleText text={text} playOnView={false} />
      </a>,
    );

    act(() => {
      fireEvent.focus(screen.getByRole('link'));
      vi.advanceTimersByTime(50);
    });

    expect(visual()).not.toBeNull();
    expect(screen.getByRole('link')).toHaveAccessibleName(text);
  });

  it('never animates with reduced motion', () => {
    reducedMotion = true;
    render(<ScrambleText text={text} />);

    act(() => {
      enterView();
      vi.advanceTimersByTime(50);
    });

    expect(visual()).toBeNull();
  });
});
