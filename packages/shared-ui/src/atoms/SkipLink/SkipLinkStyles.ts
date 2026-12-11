import { tv } from 'tailwind-variants';

export const skipLinkStyles = tv({
  base: [
    'sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:z-50',
    'focus-visible:bg-cyan focus-visible:px-4 focus-visible:py-3 focus-visible:font-display',
    'focus-visible:text-lg focus-visible:font-bold focus-visible:text-void',
  ],
});
