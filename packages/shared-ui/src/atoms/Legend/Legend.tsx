import { legendStyles } from './LegendStyles';
import type { LegendProps } from './LegendTypes';

export const Legend = ({ as: Heading = 'h2', className, ...props }: LegendProps) => (
  <Heading className={legendStyles({ className })} {...props} />
);
