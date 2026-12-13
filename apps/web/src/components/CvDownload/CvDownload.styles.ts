import { tv } from 'tailwind-variants';

export const cvDownloadStyles = tv({
  slots: {
    root: 'flex flex-col gap-2 noscript:hidden',
    icon: 'size-4 shrink-0',
    status: 'text-sm text-amber-ink empty:hidden',
  },
});
