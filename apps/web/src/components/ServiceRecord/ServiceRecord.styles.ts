import { tv } from 'tailwind-variants';

export const serviceRecordStyles = tv({
  slots: {
    section:
      'grid scroll-mt-4 [contain-intrinsic-size:auto_900px] [content-visibility:auto] items-start gap-5 laptop:grid-cols-[minmax(0,13fr)_minmax(0,6fr)]',
    entries: 'mt-6 flex flex-col gap-3.5 pb-4',
    aside: 'grid gap-5 tablet:grid-cols-2 laptop:grid-cols-1',
    studies: 'mt-5 flex flex-col gap-4 pb-4',
    studyTitle: 'leading-snug font-semibold text-ink',
    languages: 'mt-5 flex flex-col gap-3 pb-4',
    language: 'font-display text-lg font-bold tracking-wider text-ink uppercase',
    previous: 'mt-5 pb-4',
  },
});
