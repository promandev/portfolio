import type { ComponentPropsWithoutRef } from 'react';
import type { HudFrameVariants } from './HudFrame.styles';

export type HudFrameProps = ComponentPropsWithoutRef<'section'> &
  HudFrameVariants & {
    as?: 'section' | 'article' | 'aside' | 'div';
    code?: string;
  };
