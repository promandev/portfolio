import { statusLampStyles } from './StatusLamp.styles';
import type { StatusLampProps } from './StatusLamp.types';

// Decoration only: whatever the colour says is also written next to it.
export const StatusLamp = ({ tone, className }: StatusLampProps) => (
  <span aria-hidden="true" className={statusLampStyles({ tone, className })} />
);
