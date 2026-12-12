import { tv } from 'tailwind-variants';

export const bridgeStyles = tv({
  slots: {
    plate: 'mx-auto mb-5 w-full max-w-md',
    body: 'mt-6 flex flex-col gap-4 pb-4',
    alert: 'text-sm text-amber-ink',
  },
});
