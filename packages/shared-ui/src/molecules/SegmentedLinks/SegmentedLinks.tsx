import { VisuallyHidden } from '../../atoms/VisuallyHidden';
import { segmentedLinksStyles } from './SegmentedLinks.styles';
import type { SegmentedLinksProps } from './SegmentedLinks.types';

export const SegmentedLinks = ({ label, items, className }: SegmentedLinksProps) => {
  const styles = segmentedLinksStyles();

  return (
    <nav aria-label={label} className={className}>
      <ul className={styles.list()}>
        {items.map((item) => (
          <li key={item.key}>
            <a
              href={item.href}
              hrefLang={item.lang}
              lang={item.lang}
              aria-current={item.current ? 'true' : undefined}
              className={styles.link()}
            >
              <span aria-hidden="true">{item.text}</span>
              <VisuallyHidden>{item.name}</VisuallyHidden>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
