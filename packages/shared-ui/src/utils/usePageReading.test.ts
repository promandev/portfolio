import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { usePageReading } from './usePageReading';

describe('usePageReading', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps the initial value and does not read until after the first paint', () => {
    const read = vi.fn(() => true);
    const { result } = renderHook(() => usePageReading(read));

    expect(result.current).toBe(false);
    expect(read).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(read).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(read).toHaveBeenCalledTimes(1);
    expect(result.current).toBe(true);
  });

  it('follows the scroll and the resize afterwards', () => {
    let answer = false;
    const read = () => answer;
    const { result } = renderHook(() => usePageReading(read));
    act(() => {
      vi.advanceTimersByTime(40);
    });
    expect(result.current).toBe(false);

    answer = true;
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(result.current).toBe(true);

    answer = false;
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    expect(result.current).toBe(false);
  });

  it('stops listening once it is unmounted', () => {
    const read = vi.fn(() => true);
    const { unmount } = renderHook(() => usePageReading(read));
    unmount();

    window.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(100);
    expect(read).not.toHaveBeenCalled();
  });
});
