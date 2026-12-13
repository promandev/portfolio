import { tv } from 'tailwind-variants';

export const hologramBackdropStyles = tv({
  slots: {
    stage: 'pointer-events-none absolute inset-x-0 top-0 -z-20 h-svh',
    layer: 'pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden',
    sky: 'size-full',
    stars: 'fill-ink-meta',
    globe: 'fill-none stroke-line',
    detail: 'stroke-line-strong',
    live: 'absolute inset-0 motion-safe:animate-fade-in',
  },
});
