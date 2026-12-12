import { tv } from 'tailwind-variants';

export const bootSequenceStyles = tv({
  slots: {
    overlay: [
      'fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-void p-4',
      'animate-boot-out motion-reduce:hidden',
    ],
    plate: 'w-full max-w-md',
    title: 'font-display text-2xl font-bold tracking-widest text-ink uppercase',
    systems: 'boot-steps mt-6 flex flex-col gap-3',
    system: [
      'flex items-center justify-between gap-4 border-b border-line pb-2',
      'font-display text-base font-semibold tracking-widest text-ink uppercase',
    ],
    status: 'flex items-center gap-2 font-mono text-xs tracking-wider text-amber-ink normal-case',
    lamp: 'size-2 rounded-full bg-amber',
    skip: 'mt-7 w-full',
  },
});
