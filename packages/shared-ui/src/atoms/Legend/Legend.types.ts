import type { ComponentPropsWithoutRef } from 'react';

export type LegendProps = ComponentPropsWithoutRef<'h2'> & {
  as?: 'h1' | 'h2' | 'h3';
  // Scrambles a text title once, when it first comes into view.
  scramble?: boolean;
};
