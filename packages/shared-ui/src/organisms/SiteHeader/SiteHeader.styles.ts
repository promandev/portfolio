import { tv } from 'tailwind-variants';

export const siteHeaderStyles = tv({
  slots: {
    header: 'flex min-h-14 items-center gap-3 border-b border-line laptop:gap-6',
    brand: 'flex flex-col justify-center font-display text-xl font-bold tracking-widest uppercase',
    subtitle:
      'hidden font-mono text-xs font-normal tracking-normal text-ink-meta normal-case tablet:block',
    navigation: 'order-3 ml-0 laptop:order-none laptop:ml-auto',
    tools: 'ml-auto flex items-center gap-3 laptop:ml-0',
  },
});
