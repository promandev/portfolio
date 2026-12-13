import { MicroLabel } from '../../atoms/MicroLabel';
import { hudFrameStyles } from './HudFrame.styles';
import type { HudFrameProps } from './HudFrame.types';
import { Corner } from './Corner';
import { PlateScan } from './PlateScan';

export const HudFrame = ({
  as: Element = 'section',
  tone,
  material,
  code,
  className,
  children,
  ...props
}: HudFrameProps) => {
  const styles = hudFrameStyles({ tone, material });

  return (
    <Element className={styles.frame({ className })} {...props}>
      <div className={styles.surface()}>
        <PlateScan className={styles.scan()} />
        <Corner className={styles.corner({ className: 'top-0 left-0' })} />
        <Corner className={styles.corner({ className: 'top-0 right-0 -scale-x-100' })} />
        <Corner className={styles.corner({ className: 'bottom-0 left-0 -scale-y-100' })} />
        <Corner className={styles.corner({ className: 'right-0 bottom-0 -scale-100' })} />
        {children}
        {code && <MicroLabel className={styles.code()}>{code}</MicroLabel>}
      </div>
    </Element>
  );
};
