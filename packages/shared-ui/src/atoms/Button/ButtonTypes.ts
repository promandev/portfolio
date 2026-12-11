import type { ComponentPropsWithoutRef } from 'react';
import type { ButtonVariants } from './ButtonStyles';

export type ButtonProps = ComponentPropsWithoutRef<'button'> & ButtonVariants;
