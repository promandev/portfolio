import { tv } from 'tailwind-variants';

export const targetingHudStyles = tv({
  slots: {
    root: 'pointer-events-none fixed inset-0 -z-10 overflow-hidden font-mono text-xs font-semibold tracking-widest text-amber-ink uppercase',
    corner: 'absolute size-6 border-amber-ink/75',
    rail: 'absolute inset-y-[22%] hidden w-px bg-linear-to-b from-amber-ink via-transparent to-amber-ink opacity-40 laptop:block',
    readout:
      'absolute top-1/2 right-5 hidden -translate-y-1/2 [writing-mode:vertical-rl] laptop:block',
    lock: 'absolute top-(--horizon) left-[calc(50%+8.5rem)] hidden -translate-y-1/2 font-display text-2xl font-semibold tracking-[0.3em] whitespace-nowrap text-cyan opacity-0 [text-shadow:0_0_1rem_var(--color-void),0_0_0.25rem_var(--color-void)] data-[locked=true]:opacity-100 motion-safe:transition-opacity motion-safe:duration-300 laptop:block',
  },
  variants: {
    place: {
      topLeft: { corner: 'top-2 left-2 border-t-2 border-l-2' },
      topRight: { corner: 'top-2 right-2 border-t-2 border-r-2' },
      bottomLeft: { corner: 'bottom-2 left-2 border-b-2 border-l-2' },
      bottomRight: { corner: 'right-2 bottom-2 border-r-2 border-b-2' },
    },
    side: {
      left: { rail: 'left-3.5' },
      right: { rail: 'right-3.5' },
    },
  },
});
