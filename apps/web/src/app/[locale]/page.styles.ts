import { tv } from 'tailwind-variants';

export const homeStyles = tv({
  slots: {
    // The gaps let the trench show between the plates; the one above the contact plate holds the target.
    page: [
      'relative flex flex-col gap-5 pb-5',
      'laptop:[&>#arsenal]:mt-[24svh] laptop:[&>#contact]:mt-[44svh] laptop:[&>#service-record]:mt-[24svh]',
    ],
    firstView: [
      'grid gap-5 laptop:min-h-[min(44.25rem,calc(100svh-7rem))]',
      'laptop:grid-cols-[minmax(0,568fr)_minmax(0,788fr)]',
    ],
  },
});
