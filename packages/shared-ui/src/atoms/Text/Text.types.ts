import type { ComponentPropsWithoutRef } from 'react';
import type { TextVariants } from './Text.styles';

export type TextProps = ComponentPropsWithoutRef<'p'> &
  TextVariants & {
    as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  };
