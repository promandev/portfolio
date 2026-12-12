import { tv } from 'tailwind-variants';

export const textFieldStyles = tv({
  slots: {
    field: 'flex flex-col gap-1.5',
    label: 'font-display text-sm font-bold tracking-widest text-ink uppercase',
    control: [
      'min-h-11 w-full border border-line-strong bg-void px-3 py-2 text-base text-ink',
      'caret-amber hover:border-amber/80 aria-invalid:border-amber',
    ],
    error: 'text-sm text-amber-ink',
  },
});
