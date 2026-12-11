import { tv, type VariantProps } from 'tailwind-variants';

export const hudFrameStyles = tv({
  slots: {
    frame: 'bevel [--bevel:14px] relative p-px',
    surface: [
      'bevel [--bevel:13.4px] relative h-full px-6 py-8 tablet:px-8',
      'bg-linear-to-b from-surface-raised/95 to-surface/95 to-40%',
    ],
    screw: 'pointer-events-none absolute size-2.5 text-line-strong',
    code: 'absolute right-9 bottom-3',
  },
  variants: {
    tone: {
      idle: { frame: 'bg-line' },
      active: { frame: 'bg-cyan' },
    },
  },
  defaultVariants: { tone: 'idle' },
});

export type HudFrameVariants = VariantProps<typeof hudFrameStyles>;
