import { buttonStyles } from './Button.styles';
import type { ButtonProps } from './Button.types';

export const Button = ({ tone, className, type = 'button', ...props }: ButtonProps) => (
  <button type={type} className={buttonStyles({ tone, className })} {...props} />
);
