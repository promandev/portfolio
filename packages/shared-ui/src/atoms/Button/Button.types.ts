import type { ComponentPropsWithoutRef } from 'react';
import type { ButtonVariants } from './Button.styles';

export type ButtonProps = ComponentPropsWithoutRef<'button'> & ButtonVariants;
