import { tv } from 'tailwind-variants';

const plate = [
  'relative isolate bevel [--bevel:10px] bg-void/90 backdrop-blur-sm',
  'before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bevel-ring before:[--bevel:10px] before:bg-amber/55',
];

export const trenchScopeStyles = tv({
  slots: {
    root: [
      'fixed right-[var(--corner-inset,1rem)] bottom-4 z-30 flex flex-col items-end gap-1.5',
      'invisible translate-y-2 opacity-0 data-[shown=true]:visible data-[shown=true]:translate-y-0 data-[shown=true]:opacity-100',
      'motion-safe:transition-[opacity,translate,visibility] motion-safe:duration-300 motion-safe:ease-out',
    ],
    screen: [
      ...plate,
      'hidden h-[9.375rem] w-60 font-mono text-[0.625rem] leading-none font-semibold tracking-[0.18em] text-amber-ink uppercase laptop:block',
      'opacity-0 data-[active=true]:opacity-100 motion-safe:transition-opacity motion-safe:duration-500 motion-safe:data-[active=true]:duration-150',
    ],
    top: 'absolute inset-x-3.5 top-2.5 z-10 flex items-center justify-between gap-3 whitespace-nowrap',
    name: 'truncate text-right data-[locked=true]:text-cyan',
    view: 'absolute inset-x-0 top-[1.375rem] h-[6.5rem] w-full overflow-hidden',
    here: 'pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-signal-red',
    edge: 'stroke-amber/80',
    frame: 'fill-none stroke-amber',
    endWall: 'fill-surface stroke-amber',
    sight: 'fill-none stroke-amber-ink data-[locked=true]:stroke-cyan',
    scan: 'pointer-events-none absolute inset-0 z-10 bg-[repeating-linear-gradient(0deg,transparent_0_2px,--alpha(var(--color-void)/40%)_2px_3px)]',
    bottom: 'absolute inset-x-3.5 bottom-2.5 z-20 flex items-end justify-between gap-3',
    range: 'flex items-baseline gap-2',
    digits: 'text-lg leading-none tracking-[0.08em] text-amber tabular-nums',
    ladder: 'flex gap-1 pb-0.5',
    rung: [
      'h-2.5 w-4 inset-ring inset-ring-amber/50',
      'data-[state=past]:bg-amber/60 data-[state=past]:inset-ring-0',
      'data-[state=here]:bg-signal-red data-[state=here]:inset-ring-0',
    ],
    button: [
      ...plate,
      'group inline-flex size-11 cursor-pointer items-center justify-center gap-2.5 font-mono text-xs font-semibold tracking-[0.2em] text-amber-ink uppercase laptop:w-60',
      'hover:bg-amber/10 hover:text-amber hover:before:bg-amber',
      'focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-amber',
      'motion-safe:transition-colors motion-safe:duration-150',
    ],
    arrow:
      'size-4 shrink-0 group-hover:-translate-y-0.5 motion-safe:transition-transform motion-safe:duration-200',
    label: 'sr-only laptop:not-sr-only',
  },
});
