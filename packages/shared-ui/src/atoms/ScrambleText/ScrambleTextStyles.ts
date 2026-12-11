import { tv } from 'tailwind-variants';

export const scrambleTextStyles = tv({
  slots: {
    word: 'relative inline-block',
    sizer: 'invisible',
    frame: 'absolute inset-0 overflow-hidden whitespace-nowrap',
  },
});
