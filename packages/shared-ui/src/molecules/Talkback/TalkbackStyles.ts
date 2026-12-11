import { tv } from 'tailwind-variants';

export const talkbackStyles = tv({
  slots: {
    strip: 'grid gap-3 tablet:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]',
    cell: 'border border-line bg-surface/80 px-4 py-2.5',
    label: 'font-display text-xs font-bold tracking-widest text-ink-meta uppercase',
    value: 'mt-1 font-mono text-sm font-semibold text-ink',
  },
});
