import type { ComponentPropsWithoutRef } from 'react';

export type LegendProps = ComponentPropsWithoutRef<'h2'> & {
  as?: 'h2' | 'h3';
};
