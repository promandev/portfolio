import { tv, type VariantProps } from 'tailwind-variants';

export const hudFrameStyles = tv({
  slots: {
    frame: '[--bevel:14px] relative p-px',
    surface: 'bevel [--bevel:13.4px] relative h-full bg-linear-to-b to-40% px-6 py-8 tablet:px-8',
    screw: 'pointer-events-none absolute size-2.5 text-line-strong',
    code: 'absolute right-9 bottom-3',
  },
  variants: {
    tone: { idle: {}, active: {} },
    material: {
      steel: { frame: 'bevel', surface: 'from-surface-raised/95 to-surface/95' },
      // Draws only the 1px edge, so what is behind the plate shows through the surface.
      glass: {
        frame: 'before:bevel-ring before:pointer-events-none before:absolute before:inset-0',
        surface: 'from-surface-raised/75 to-surface/65',
      },
    },
  },
  compoundVariants: [
    { material: 'steel', tone: 'idle', class: { frame: 'bg-line' } },
    { material: 'steel', tone: 'active', class: { frame: 'bg-cyan' } },
    { material: 'glass', tone: 'idle', class: { frame: 'before:bg-line' } },
    { material: 'glass', tone: 'active', class: { frame: 'before:bg-cyan' } },
  ],
  defaultVariants: { tone: 'idle', material: 'steel' },
});

export type HudFrameVariants = VariantProps<typeof hudFrameStyles>;
