// Scroll positions where each stretch of the trench starts; the last one is the end of the page.
// Anchors that do not keep growing (a short page, sections out of order) are folded into the
// previous one, so the progress never runs backwards.
const increasing = (anchors: readonly number[]) =>
  anchors.reduce<number[]>(
    (kept, anchor) => [...kept, Math.max(anchor, kept.at(-1) ?? anchor)],
    [],
  );

// Each stretch can weigh more than another: a stretch of weight 3 covers three times as much of
// the run as one of weight 1 over the same scroll. Without weights every stretch weighs the same.
// A stretch with no scroll of its own (a section shorter than the screen, whose flights overlap)
// weighs nothing: its share would be crossed in a single pixel and the camera would jump ahead.
export const progressAt = (
  scroll: number,
  anchors: readonly number[],
  weights: readonly number[] = [],
) => {
  const points = increasing(anchors);
  const last = points.length - 1;
  if (last < 1) return 0;

  const weightOf = (stretch: number) =>
    (points[stretch + 1] ?? 0) > (points[stretch] ?? 0) ? Math.max(0, weights[stretch] ?? 1) : 0;
  let total = 0;
  for (let stretch = 0; stretch < last; stretch += 1) total += weightOf(stretch);
  if (total === 0) return 0;

  const stretch = points.findLastIndex((point) => point <= scroll);
  if (stretch < 0) return 0;
  if (stretch >= last) return 1;

  const start = points[stretch] ?? 0;
  const end = points[stretch + 1] ?? start;
  const inside = end > start ? (scroll - start) / (end - start) : 0;
  let before = 0;
  for (let earlier = 0; earlier < stretch; earlier += 1) before += weightOf(earlier);

  return (before + weightOf(stretch) * inside) / total;
};
