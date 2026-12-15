import { describe, expect, it, vi } from 'vitest';
import { createJourney, horizonRange } from './journey';
import { progressAt } from './progress';

describe('createJourney', () => {
  it('keeps the progress between 0 and 1 and only tells listeners about real changes', () => {
    const journey = createJourney();
    const listener = vi.fn();
    journey.subscribe(listener);

    journey.setProgress(4);
    expect(journey.getProgress()).toBe(1);
    journey.setProgress(1);
    journey.setProgress(-2);
    expect(journey.getProgress()).toBe(0);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('counts shots and stops telling listeners that unsubscribed', () => {
    const journey = createJourney();
    const listener = vi.fn();
    const stop = journey.subscribe(listener);

    journey.fire();
    stop();
    journey.fire();
    expect(journey.getShots()).toBe(2);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('keeps the horizon on the screen and tells listeners when it moves', () => {
    const journey = createJourney();
    const listener = vi.fn();
    journey.subscribe(listener);

    journey.setHorizon(0.2);
    journey.setHorizon(0.2);
    expect(journey.getHorizon()).toBe(0.2);
    journey.setHorizon(-1);
    expect(journey.getHorizon()).toBe(horizonRange.min);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('remembers whether the target is locked', () => {
    const journey = createJourney();
    journey.setLocked(true);
    expect(journey.isLocked()).toBe(true);
  });

  it('keeps the stage a whole number from 0 and only tells listeners when it changes', () => {
    const journey = createJourney();
    const listener = vi.fn();
    journey.subscribe(listener);

    journey.setStage(2);
    journey.setStage(2);
    expect(journey.getStage()).toBe(2);
    journey.setStage(-1);
    expect(journey.getStage()).toBe(0);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe('progressAt', () => {
  const anchors = [0, 900, 2000, 3000];

  it('is 0 at the top and 1 at the end of the page', () => {
    expect(progressAt(0, anchors)).toBe(0);
    expect(progressAt(3000, anchors)).toBe(1);
    expect(progressAt(9000, anchors)).toBe(1);
    expect(progressAt(-40, anchors)).toBe(0);
  });

  it('is linear inside each stretch', () => {
    expect(progressAt(450, anchors)).toBeCloseTo(1 / 6);
    expect(progressAt(900, anchors)).toBeCloseTo(1 / 3);
    expect(progressAt(2500, anchors)).toBeCloseTo(5 / 6);
  });

  it('never runs backwards when the anchors are out of order', () => {
    const messy = [0, 1200, 800, 3000];
    const samples = [0, 400, 800, 1200, 2000, 3000].map((scroll) => progressAt(scroll, messy));
    expect(samples).toEqual([...samples].sort((a, b) => a - b));
  });

  it('is 0 without at least two anchors', () => {
    expect(progressAt(500, [0])).toBe(0);
    expect(progressAt(500, [])).toBe(0);
  });
});

describe('progressAt with weights', () => {
  const anchors = [0, 1000, 1500, 2500];

  it('gives a heavier stretch more of the run over the same scroll', () => {
    const weights = [1, 3, 1];
    expect(progressAt(1000, anchors, weights)).toBeCloseTo(1 / 5);
    expect(progressAt(1250, anchors, weights)).toBeCloseTo(2.5 / 5);
    expect(progressAt(1500, anchors, weights)).toBeCloseTo(4 / 5);
    expect(progressAt(2500, anchors, weights)).toBe(1);
  });

  it('treats a missing weight as 1 and is 0 when nothing weighs anything', () => {
    expect(progressAt(1000, anchors, [1])).toBeCloseTo(1 / 3);
    expect(progressAt(1000, anchors, [0, 0, 0])).toBe(0);
  });

  it('does not jump when a section between two flights is shorter than the screen', () => {
    const overlapping = [0, 1000, 1800, 1600, 2400];
    const weights = [1, 3, 1, 3];
    const before = progressAt(1799, overlapping, weights);
    const after = progressAt(1801, overlapping, weights);

    expect(after - before).toBeLessThan(0.01);
    expect(progressAt(1800, overlapping, weights)).toBeCloseTo(4 / 7);
    expect(progressAt(2400, overlapping, weights)).toBe(1);
  });
});
