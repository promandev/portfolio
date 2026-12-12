import { tv } from 'tailwind-variants';

export const arsenalStyles = tv({
  slots: {
    section: 'scroll-mt-4 pt-3',
    // The only heading with no plate of its own: the scene flies behind it.
    title: 'bg-void/85 px-2 py-1.5',
    grid: 'mt-5 grid gap-5 tablet:grid-cols-2 desktop:grid-cols-4',
  },
});
