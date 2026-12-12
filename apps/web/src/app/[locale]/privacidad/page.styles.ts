import { tv } from 'tailwind-variants';

export const privacyStyles = tv({
  slots: {
    plate: 'mx-auto mb-5 w-full max-w-3xl',
    topics: 'mt-6 flex flex-col gap-6 pb-4',
    heading: 'font-display text-lg font-bold text-ink',
    body: 'mt-2',
    back: 'inline-flex min-h-11 items-center self-start text-ink underline decoration-amber/60 hover:text-amber-ink hover:decoration-amber',
  },
});
