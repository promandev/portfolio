import { tv, type VariantProps } from 'tailwind-variants';

export const hudFrameStyles = tv({
  slots: {
    frame: '[--bevel:14px] relative p-px',
    surface: 'bevel [--bevel:13.4px] relative h-full bg-linear-to-b to-50% px-6 py-8 tablet:px-8',
    corner: 'pointer-events-none absolute size-6.5 text-amber',
    code: 'absolute right-9 bottom-3',
    // The plate's own clip keeps the line inside the bevel.
    scan: [
      'pointer-events-none absolute inset-0 [container-type:size]',
      'before:absolute before:inset-x-0 before:bottom-full before:h-24 before:opacity-0',
      'before:border-b before:border-amber/80 before:bg-linear-to-b before:from-transparent before:to-amber/10',
      'motion-safe:data-scanning:before:animate-plate-scan',
    ],
  },
  variants: {
    tone: { idle: {}, active: {} },
    material: {
      steel: { frame: 'bevel', surface: 'from-surface/95 to-void/95' },
      // Draws only the 1px edge, so what is behind the plate shows through the surface.
      glass: {
        frame: 'before:bevel-ring before:pointer-events-none before:absolute before:inset-0',
        surface: 'from-surface/80 to-void/70',
      },
    },
  },
  compoundVariants: [
    { material: 'steel', tone: 'idle', class: { frame: 'bg-amber/45' } },
    { material: 'steel', tone: 'active', class: { frame: 'bg-cyan' } },
    { material: 'glass', tone: 'idle', class: { frame: 'before:bg-amber/45' } },
    { material: 'glass', tone: 'active', class: { frame: 'before:bg-cyan' } },
  ],
  defaultVariants: { tone: 'idle', material: 'steel' },
});

export type HudFrameVariants = VariantProps<typeof hudFrameStyles>;
