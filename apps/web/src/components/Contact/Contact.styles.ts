import { tv } from 'tailwind-variants';

export const contactStyles = tv({
  slots: {
    plate: 'scroll-mt-4 [contain-intrinsic-size:auto_700px] [content-visibility:auto]',
    columns: 'mt-6 grid gap-8 pb-4 laptop:grid-cols-2',
    noScript: 'mt-5 hidden text-amber-ink noscript:block',
    links: 'mt-6 flex flex-wrap gap-x-6 gap-y-2',
    link: 'inline-flex min-h-11 items-center text-ink underline decoration-amber/60 hover:text-amber-ink hover:decoration-amber',
    reveal: 'mt-6 noscript:hidden',
    details: 'mt-4 flex flex-col gap-1 font-mono text-base',
    status: 'mt-3 text-amber-ink',
    form: 'flex flex-col gap-4 noscript:hidden',
    formTitle: 'font-display text-lg font-bold tracking-widest text-ink uppercase',
    trap: 'sr-only',
    submit: 'self-start',
    outcome: 'min-h-6 text-amber-ink',
  },
});
