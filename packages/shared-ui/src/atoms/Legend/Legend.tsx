import { legendStyles } from './Legend.styles';
import type { LegendProps } from './Legend.types';

export const Legend = ({ as: Heading = 'h2', className, ...props }: LegendProps) => (
  <Heading className={legendStyles({ className })} {...props} />
);
