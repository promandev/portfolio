import { buttonStyles } from './ButtonStyles';
import type { ButtonProps } from './ButtonTypes';

export const Button = ({ tone, className, type = 'button', ...props }: ButtonProps) => (
  <button type={type} className={buttonStyles({ tone, className })} {...props} />
);
