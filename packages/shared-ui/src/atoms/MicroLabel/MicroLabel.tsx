import { microLabelStyles } from './MicroLabelStyles';
import type { MicroLabelProps } from './MicroLabelTypes';

export const MicroLabel = ({ className, ...props }: MicroLabelProps) => (
  <span aria-hidden="true" className={microLabelStyles({ className })} {...props} />
);
