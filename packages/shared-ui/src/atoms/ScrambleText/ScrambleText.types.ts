import type { ComponentPropsWithoutRef } from 'react';

export type ScrambleTextProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  text: string;
  duration?: number;
  playOnView?: boolean;
  playOnInteraction?: boolean;
};
