import { textStyles } from './TextStyles';
import type { TextProps } from './TextTypes';

export const Text = ({ as: Element = 'p', variant, className, ...props }: TextProps) => (
  <Element className={textStyles({ variant, className })} {...props} />
);
