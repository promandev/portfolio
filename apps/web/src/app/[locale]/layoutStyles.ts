import { tv } from 'tailwind-variants';

export const layoutStyles = tv({
  slots: {
    shell: 'mx-auto flex min-h-svh max-w-360 flex-col px-4 pt-3.5 tablet:px-8',
    main: 'flex-1 pt-5 focus:outline-none',
  },
});
