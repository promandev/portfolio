import { tv } from 'tailwind-variants';

export const sectionNavStyles = tv({
  slots: {
    inline: 'hidden gap-1.5 laptop:flex',
    switch: [
      'flex min-h-11 items-center border-b-2 border-amber/40 bg-void/80 px-4 inset-ring inset-ring-line',
      'font-display text-base font-semibold tracking-widest text-ink uppercase',
      'hover:border-amber hover:bg-surface-lit hover:text-amber-ink',
      'motion-safe:transition-colors motion-safe:duration-150',
    ],
    disclosure: 'group relative laptop:hidden',
    summary: [
      'flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 inset-ring inset-ring-line-strong',
      'font-display text-base font-bold tracking-widest text-ink uppercase',
      '[&::-webkit-details-marker]:hidden',
    ],
    icon: 'size-4',
    panel:
      'absolute right-0 z-40 mt-2 flex w-56 flex-col gap-1 bg-surface p-2 inset-ring inset-ring-line-strong',
  },
});
