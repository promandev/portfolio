import { tv } from 'tailwind-variants';

export const arsenalStyles = tv({
  slots: {
    section: 'scroll-mt-4 pt-3 [contain-intrinsic-size:auto_1200px] [content-visibility:auto]',
    grid: 'mt-5 grid gap-5 tablet:grid-cols-2 desktop:grid-cols-4',
  },
});
