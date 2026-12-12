import { tv } from 'tailwind-variants';

export const notFoundStyles = tv({
  slots: {
    page: 'flex flex-col items-start gap-6 py-16',
    link: 'font-display text-lg font-bold tracking-widest text-amber uppercase underline',
  },
});
