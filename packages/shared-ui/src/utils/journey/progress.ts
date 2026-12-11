// Scroll positions where each stretch of the trench starts; the last one is the end of the page.
// Anchors that do not keep growing (a short page, sections out of order) are folded into the
// previous one, so the progress never runs backwards.
const increasing = (anchors: readonly number[]) =>
  anchors.reduce<number[]>(
    (kept, anchor) => [...kept, Math.max(anchor, kept.at(-1) ?? anchor)],
    [],
  );

export const progressAt = (scroll: number, anchors: readonly number[]) => {
  const points = increasing(anchors);
  const last = points.length - 1;
  if (last < 1) return 0;

  const stretch = points.findLastIndex((point) => point <= scroll);
  if (stretch < 0) return 0;
  if (stretch >= last) return 1;

  const start = points[stretch] ?? 0;
  const end = points[stretch + 1] ?? start;
  const inside = end > start ? (scroll - start) / (end - start) : 0;

  return (stretch + inside) / last;
};

// The stretch the progress is in, counted from 0.
export const stretchAt = (progress: number, stretches: number) =>
  Math.min(stretches - 1, Math.max(0, Math.round(progress * (stretches - 1))));
