import { tv, type VariantProps } from 'tailwind-variants';

export const serviceEntryStyles = tv({
  slots: {
    entry: 'flex gap-4 tablet:gap-5',
    lamp: 'mt-6 hidden tablet:inline-block',
    plate: 'min-w-0 flex-1 border border-line bg-void/70 px-4 py-4 tablet:px-5',
    head: 'flex flex-col gap-1 tablet:flex-row tablet:items-baseline tablet:justify-between',
    company: 'font-display text-2xl leading-tight font-bold text-ink uppercase',
    period: 'shrink-0 font-mono text-sm tabular-nums text-amber-ink',
    role: 'mt-1 text-ink',
    location: 'font-mono text-xs text-ink-meta',
    projects: 'mt-3 divide-y divide-line border-t border-line',
    // The dates keep a fixed width: every row is its own grid, and the columns have to match.
    project:
      'grid gap-x-4 py-2 tablet:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_11rem] tablet:items-baseline',
    client: 'font-display text-lg leading-tight font-bold text-ink',
    projectRole: 'text-sm text-ink-soft',
    projectPeriod: 'font-mono text-xs tabular-nums text-amber-ink/85 tablet:text-right',
    note: 'mt-3 border-t border-line pt-3',
    noteTitle: 'font-display text-xs font-bold tracking-widest text-ink-meta uppercase',
    noteText: 'mt-1 text-sm leading-relaxed text-ink-soft',
  },
  variants: { current: { true: { plate: 'border-amber/80' } } },
});

export type ServiceEntryVariants = VariantProps<typeof serviceEntryStyles>;
