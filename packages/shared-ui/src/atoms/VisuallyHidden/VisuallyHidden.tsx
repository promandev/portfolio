import { visuallyHiddenStyles } from './VisuallyHiddenStyles';
import type { VisuallyHiddenProps } from './VisuallyHiddenTypes';

export const VisuallyHidden = ({ className, ...props }: VisuallyHiddenProps) => (
  <span className={visuallyHiddenStyles({ className })} {...props} />
);
