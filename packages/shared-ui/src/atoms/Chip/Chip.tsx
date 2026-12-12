import { chipStyles } from './Chip.styles';
import type { ChipProps } from './Chip.types';

export const Chip = ({ className, ...props }: ChipProps) => (
  <li className={chipStyles({ className })} {...props} />
);
