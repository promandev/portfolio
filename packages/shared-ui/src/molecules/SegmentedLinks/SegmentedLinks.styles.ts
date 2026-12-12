import { tv } from 'tailwind-variants';

export const segmentedLinksStyles = tv({
  slots: {
    list: 'flex gap-0 p-0.5 inset-ring inset-ring-line-strong',
    link: [
      'flex min-h-8 min-w-10 items-center justify-center px-2.5 font-mono text-sm font-semibold',
      'text-ink-meta hover:text-ink aria-[current=true]:bg-amber aria-[current=true]:text-void',
    ],
  },
});
