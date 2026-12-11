import { MicroLabel } from '../../atoms/MicroLabel';
import { hudFrameStyles } from './HudFrameStyles';
import type { HudFrameProps } from './HudFrameTypes';
import { Screw } from './Screw';

export const HudFrame = ({
  as: Element = 'section',
  tone,
  code,
  className,
  children,
  ...props
}: HudFrameProps) => {
  const styles = hudFrameStyles({ tone });

  return (
    <Element className={styles.frame({ className })} {...props}>
      <div className={styles.surface()}>
        <Screw className={styles.screw({ className: 'top-3 left-3' })} />
        <Screw className={styles.screw({ className: 'top-3 right-3' })} />
        <Screw className={styles.screw({ className: 'bottom-3 left-3' })} />
        <Screw className={styles.screw({ className: 'right-3 bottom-3' })} />
        {children}
        {code && <MicroLabel className={styles.code()}>{code}</MicroLabel>}
      </div>
    </Element>
  );
};
