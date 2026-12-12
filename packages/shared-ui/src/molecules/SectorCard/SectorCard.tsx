import { StatusLamp } from '../../atoms/StatusLamp';
import { sectorCardStyles } from './SectorCard.styles';
import type { SectorCardProps } from './SectorCard.types';

export const SectorCard = ({
  as: Anchor = 'a',
  name,
  detail,
  period,
  number,
  lit,
  compact,
  className,
  ...props
}: SectorCardProps) => {
  const styles = sectorCardStyles({ lit, compact });

  return (
    <Anchor className={styles.card({ className })} {...props}>
      {!compact && <StatusLamp tone={lit ? 'open' : 'idle'} className={styles.lamp()} />}
      <span className={styles.body()}>
        <span className={styles.name()}>{name}</span>{' '}
        {!compact && detail && <span className={styles.detail()}>{detail}</span>}{' '}
        <span className={styles.period()}>{period}</span>
      </span>
      {number && (
        <span aria-hidden="true" className={styles.number()}>
          {number}
        </span>
      )}
    </Anchor>
  );
};
