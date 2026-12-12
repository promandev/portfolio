import { tv, type VariantProps } from 'tailwind-variants';

export const statusLampStyles = tv({
  base: 'inline-block size-3 shrink-0 rounded-full border-2',
  variants: {
    tone: {
      now: 'border-amber bg-amber',
      open: 'border-ink bg-cyan',
      idle: 'border-line-strong bg-transparent',
    },
  },
  defaultVariants: { tone: 'idle' },
});

export type StatusLampVariants = VariantProps<typeof statusLampStyles>;
