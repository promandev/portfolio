import { textStyles } from './Text.styles';
import type { TextProps } from './Text.types';

export const Text = ({ as: Element = 'p', variant, className, ...props }: TextProps) => (
  <Element className={textStyles({ variant, className })} {...props} />
);
