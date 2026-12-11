import { tv } from 'tailwind-variants';

export const soundToggleStyles = tv({
  slots: {
    button: [
      'group inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2',
      'text-ink-meta hover:text-ink aria-pressed:text-ink',
    ],
    icon: 'size-5 laptop:hidden',
    label: 'sr-only font-mono text-sm laptop:not-sr-only',
    track: 'hidden h-4.5 w-8.5 p-0.5 inset-ring inset-ring-line-strong laptop:flex',
    knob: 'h-full w-3 bg-line-strong group-aria-pressed:ml-auto group-aria-pressed:bg-amber',
  },
});
