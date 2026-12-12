import { tv } from 'tailwind-variants';

export const blueprintStyles = tv({
  slots: {
    plate: 'min-w-0',
    head: 'flex flex-col-reverse gap-4 tablet:flex-row tablet:items-start tablet:justify-between',
    title: [
      'font-display text-4xl leading-[0.95] font-bold wrap-break-word text-ink uppercase',
      'tablet:text-5xl',
    ],
    subtitle: 'mt-3 font-display text-xl font-semibold text-cyan',
    actions: 'flex shrink-0 flex-wrap justify-end gap-2',
    columns: 'mt-8 grid gap-8 pb-6 desktop:grid-cols-2',
    mission: 'mt-5 flex flex-col gap-4',
    entry: 'border-l border-line-strong pl-4 leading-relaxed text-ink-soft [&_strong]:text-ink',
    layers: 'mt-5 flex flex-col gap-3',
    layer: 'flex border border-line bg-void/60',
    level: [
      'flex w-11 shrink-0 items-center justify-center bg-surface-lit',
      'font-display text-xl font-bold text-ink',
    ],
    content: 'min-w-0 flex-1 px-4 py-3',
    layerName: 'font-display text-sm font-bold tracking-widest text-ink uppercase',
    chips: 'mt-2.5 flex flex-wrap gap-2',
  },
  variants: { single: { true: { columns: 'desktop:grid-cols-1' } } },
});
