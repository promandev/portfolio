import { tv } from 'tailwind-variants';

export const replyStyles = tv({
  slots: {
    reply: 'flex flex-col gap-2 text-sm text-ink',
    title: 'font-display text-lg font-bold',
    muted: 'text-ink-muted',
    list: 'flex flex-col gap-1',
    term: 'font-semibold',
    link: 'inline-block py-1 text-ink underline decoration-amber/60 hover:text-amber-ink hover:decoration-amber',
    retry: 'self-start px-3 text-sm',
  },
});
