import { ScrambleText } from '../ScrambleText';
import { legendStyles } from './Legend.styles';
import type { LegendProps } from './Legend.types';

export const Legend = ({
  as: Heading = 'h2',
  scramble = false,
  className,
  children,
  ...props
}: LegendProps) => (
  <Heading className={legendStyles({ className })} {...props}>
    {scramble && typeof children === 'string' ? (
      <ScrambleText text={children} duration={700} playOnInteraction={false} />
    ) : (
      children
    )}
  </Heading>
);
