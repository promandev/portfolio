import type { ComponentPropsWithoutRef } from 'react';

export type LegendProps = ComponentPropsWithoutRef<'h2'> & {
  as?: 'h1' | 'h2' | 'h3';
};
