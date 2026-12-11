import { tv } from 'tailwind-variants';

export const projectViewStyles = tv({
  slots: {
    view: 'flex flex-col gap-5 laptop:grid laptop:grid-cols-[18.75rem_minmax(0,1fr)] laptop:items-start',
    bank: 'laptop:order-first',
    list: 'grid gap-2 tablet:grid-cols-2 laptop:grid-cols-1',
    note: 'mb-6 border-t border-line pt-4 text-sm leading-relaxed text-ink-soft',
  },
});
