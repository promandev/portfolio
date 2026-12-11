import { chipStyles } from './ChipStyles';
import type { ChipProps } from './ChipTypes';

export const Chip = ({ className, ...props }: ChipProps) => (
  <li className={chipStyles({ className })} {...props} />
);
