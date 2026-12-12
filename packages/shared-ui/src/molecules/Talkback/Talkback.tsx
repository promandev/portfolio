import { talkbackStyles } from './Talkback.styles';
import type { TalkbackProps } from './Talkback.types';

export const Talkback = ({ items, className }: TalkbackProps) => {
  const styles = talkbackStyles();

  return (
    <dl className={styles.strip({ className })}>
      {items.map(({ label, value }) => (
        <div key={label} className={styles.cell()}>
          <dt className={styles.label()}>{label}</dt>
          <dd className={styles.value()}>{value}</dd>
        </div>
      ))}
    </dl>
  );
};
