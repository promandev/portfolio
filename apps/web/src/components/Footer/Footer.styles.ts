import { tv } from 'tailwind-variants';

export const footerStyles = tv({
  base: 'flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-line py-3',
});

export const footerLinkStyles = tv({
  base: 'inline-flex min-h-6 items-center text-sm text-ink-meta underline decoration-amber/50 hover:text-ink hover:decoration-amber',
});
