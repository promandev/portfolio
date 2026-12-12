import { tv, type VariantProps } from 'tailwind-variants';

export const sectorCardStyles = tv({
  slots: {
    card: [
      'flex h-full min-h-11 items-start gap-3.5 border border-line bg-void/70 px-4 py-3',
      'text-left hover:border-amber/70 hover:bg-surface-lit/60',
      'motion-safe:transition-colors motion-safe:duration-150',
    ],
    lamp: 'mt-1.5',
    body: 'flex min-w-0 flex-1 flex-col gap-0.5',
    name: 'font-display text-xl leading-tight font-bold text-ink',
    detail: 'text-sm text-ink-soft',
    period: 'font-mono text-xs tabular-nums text-amber-ink',
    number: 'font-mono text-xs text-amber',
  },
  variants: {
    lit: {
      true: {
        card: 'border-cyan bg-cyan/10 ring-1 ring-cyan ring-inset hover:border-cyan hover:bg-cyan/10',
      },
    },
    compact: { true: { card: 'py-2.5', name: 'text-lg' } },
  },
});

export type SectorCardVariants = VariantProps<typeof sectorCardStyles>;
