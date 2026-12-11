import { tv } from 'tailwind-variants';

export const trenchBackdropStyles = tv({
  slots: {
    stage: 'pointer-events-none absolute inset-0 -z-20',
    layer: 'pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden',
    sky: 'size-full',
    line: 'fill-none stroke-amber',
    live: 'absolute inset-0 motion-safe:animate-fade-in',
  },
});
