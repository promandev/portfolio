import { tv } from 'tailwind-variants';

export const cmsStyles = tv({
  slots: {
    page: 'mx-auto mb-5 flex w-full max-w-3xl flex-col gap-4',
    nav: 'flex flex-wrap gap-2',
    navLink:
      'inline-flex min-h-11 items-center border border-line-strong px-3 font-display text-sm font-bold tracking-widest text-ink uppercase hover:border-amber aria-[current=page]:border-amber aria-[current=page]:text-amber-ink',
    plate: 'w-full',
    body: 'mt-6 flex flex-col gap-4 pb-4',
    rows: 'flex flex-col divide-y divide-line-strong',
    row: 'flex flex-col gap-2 py-3',
    title: 'font-display text-lg font-bold text-ink',
    meta: 'text-sm text-ink-muted',
    tools: 'flex flex-wrap gap-2',
    link: 'inline-flex min-h-11 items-center text-ink underline decoration-amber/60 hover:text-amber-ink hover:decoration-amber',
    group: 'flex flex-col gap-4 border border-line-strong p-3',
    legend: 'px-1 font-display text-sm font-bold tracking-widest text-ink uppercase',
    label: 'font-display text-sm font-bold tracking-widest text-ink uppercase',
    pair: 'grid gap-4 tablet:grid-cols-2',
    select: 'min-h-11 w-full border border-line-strong bg-void px-3 text-base text-ink',
    check: 'flex min-h-11 items-center gap-3 text-ink',
    box: 'size-5 accent-amber',
    error: 'text-sm text-amber-ink',
    message: 'whitespace-pre-wrap text-ink',
  },
});
