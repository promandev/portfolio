import { tv } from 'tailwind-variants';

export const modalDialogStyles = tv({
  base: [
    'm-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overscroll-contain border-0',
    'bg-void p-4 text-ink backdrop:bg-void tablet:p-8',
  ],
});
