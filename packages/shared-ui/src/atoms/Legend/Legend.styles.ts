import { tv } from 'tailwind-variants';

export const legendStyles = tv({
  base: [
    'flex items-end gap-3.5 font-display text-base leading-none font-bold tracking-widest text-ink uppercase',
    'before:h-2.5 before:flex-1 before:border-t before:border-l before:border-line-strong',
    'after:h-2.5 after:flex-1 after:border-t after:border-r after:border-line-strong',
  ],
});
