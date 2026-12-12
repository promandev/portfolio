import { microLabelStyles } from './MicroLabel.styles';
import type { MicroLabelProps } from './MicroLabel.types';

export const MicroLabel = ({ className, ...props }: MicroLabelProps) => (
  <span aria-hidden="true" className={microLabelStyles({ className })} {...props} />
);
