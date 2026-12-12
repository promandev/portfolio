import { tv } from 'tailwind-variants';

export const subsystemPlateStyles = tv({
  slots: {
    strip: 'mt-4 flex gap-1',
    segment: 'h-1.5 flex-1 bg-line-strong motion-safe:animate-calibrate',
    items: 'mt-5 flex flex-wrap gap-2',
  },
});
