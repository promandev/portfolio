import { tv } from 'tailwind-variants';

export const trenchInterludeStyles = tv({
  slots: {
    // Phones never draw the trench, so they get no empty flight to scroll through.
    root: 'pointer-events-none relative hidden select-none tablet:block tablet:h-[50svh] laptop:h-[80svh]',
    marker: 'sticky top-[14svh] flex flex-col items-center gap-3 text-center',
    counter: 'font-mono text-xs font-semibold tracking-[0.4em] text-amber-ink uppercase',
    name: [
      'font-display text-5xl leading-none font-semibold tracking-[0.14em] text-ink uppercase laptop:text-7xl desktop:text-8xl',
      '[text-shadow:0_0_1.5rem_var(--color-void),0_0_0.3rem_var(--color-void)]',
    ],
    rule: 'relative block h-px w-56 bg-amber-ink/70 before:absolute before:-top-1 before:left-0 before:h-2.25 before:w-px before:bg-amber-ink after:absolute after:-top-1 after:right-0 after:h-2.25 after:w-px after:bg-amber-ink',
  },
});
