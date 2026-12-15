import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useStages } from './useStages';

describe('useStages', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stays at zero until it is told to begin', () => {
    const { result } = renderHook(() => useStages(false, 3));

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe(0);
  });

  it('moves up one stage per turn and stops at the count', () => {
    const { result } = renderHook(() => useStages(true, 3));
    expect(result.current).toBe(0);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(1);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(2);

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe(3);
  });

  it('starts counting once begin turns true', () => {
    const { result, rerender } = renderHook(({ begin }) => useStages(begin, 2), {
      initialProps: { begin: false },
    });
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(result.current).toBe(0);

    rerender({ begin: true });
    act(() => {
      vi.advanceTimersByTime(10);
    });
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(result.current).toBe(2);
  });
});
