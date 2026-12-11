import { tv, type VariantProps } from 'tailwind-variants';

export const buttonStyles = tv({
  base: [
    'bevel [--bevel:8px] inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 px-5',
    'font-display text-lg font-bold tracking-widest uppercase',
    'focus-visible:outline-2 focus-visible:-outline-offset-4',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'motion-safe:transition-colors motion-safe:duration-150',
  ],
  variants: {
    tone: {
      primary: 'bg-cyan text-void hover:bg-ink focus-visible:outline-void',
      secondary: [
        'relative isolate bg-line-strong text-ink focus-visible:outline-amber',
        'before:bevel before:absolute before:inset-px before:-z-10 before:bg-surface-raised',
        'before:[--bevel:7.4px] hover:before:bg-surface-lit',
      ],
    },
  },
  defaultVariants: { tone: 'secondary' },
});

export type ButtonVariants = VariantProps<typeof buttonStyles>;
