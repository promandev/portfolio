import { tv, type VariantProps } from 'tailwind-variants';

export const sectorCardStyles = tv({
  slots: {
    card: [
      'flex h-full min-h-11 items-start gap-3.5 border border-line bg-surface px-4 py-3',
      'text-left hover:border-line-strong hover:bg-surface-raised',
      'motion-safe:transition-colors motion-safe:duration-150',
    ],
    lamp: 'mt-1.5',
    body: 'flex min-w-0 flex-1 flex-col gap-0.5',
    name: 'font-display text-xl leading-tight font-bold text-ink',
    detail: 'text-sm text-ink-soft',
    period: 'font-mono text-xs tabular-nums text-ink-meta',
    number: 'font-mono text-xs text-ink-meta',
  },
  variants: {
    lit: {
      true: { card: 'border-cyan bg-surface-lit ring-1 ring-cyan ring-inset hover:border-cyan' },
    },
    compact: { true: { card: 'py-2.5', name: 'text-lg' } },
  },
});

export type SectorCardVariants = VariantProps<typeof sectorCardStyles>;
