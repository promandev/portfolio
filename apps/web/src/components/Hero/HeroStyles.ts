import { tv } from 'tailwind-variants';

export const heroStyles = tv({
  slots: {
    content: 'flex flex-col pt-2 tablet:px-2',
    role: 'mt-5',
    stack: 'mt-3',
    summary: 'mt-5',
    current: 'mt-3',
    location: 'mt-6',
    actions: 'mt-6 flex flex-col gap-3.5 tablet:flex-row tablet:flex-wrap',
  },
});
