import { tv } from 'tailwind-variants';

export const homeStyles = tv({
  slots: {
    page: 'relative flex flex-col gap-5 pb-5',
    firstView: [
      'grid gap-5 laptop:min-h-[min(44.25rem,calc(100svh-7rem))]',
      'laptop:grid-cols-[minmax(0,568fr)_minmax(0,788fr)]',
    ],
  },
});
