import { visuallyHiddenStyles } from './VisuallyHidden.styles';
import type { VisuallyHiddenProps } from './VisuallyHidden.types';

export const VisuallyHidden = ({ className, ...props }: VisuallyHiddenProps) => (
  <span className={visuallyHiddenStyles({ className })} {...props} />
);
