import { tv, type VariantProps } from 'tailwind-variants';

export const textStyles = tv({
  variants: {
    variant: {
      display:
        'font-display text-5xl leading-[0.95] font-bold tracking-[0.01em] uppercase desktop:text-7xl',
      role: 'font-display text-2xl leading-tight font-semibold text-amber desktop:text-3xl',
      lead: 'max-w-[65ch] text-lg leading-relaxed text-ink desktop:text-xl',
      body: 'max-w-[65ch] text-base leading-relaxed text-ink-soft',
      meta: 'font-mono text-sm tabular-nums text-amber-ink',
      stack: 'font-mono text-sm font-semibold text-ink desktop:text-base',
    },
  },
  defaultVariants: { variant: 'body' },
});

export type TextVariants = VariantProps<typeof textStyles>;
