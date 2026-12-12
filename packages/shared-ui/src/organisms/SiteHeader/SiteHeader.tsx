import { VisuallyHidden } from '../../atoms/VisuallyHidden';
import { siteHeaderStyles } from './SiteHeader.styles';
import type { SiteHeaderProps } from './SiteHeader.types';

export const SiteHeader = ({
  homeHref,
  shortName,
  fullName,
  navigation,
  tools,
}: SiteHeaderProps) => {
  const styles = siteHeaderStyles();

  return (
    <header className={styles.header()}>
      <a href={homeHref} className={styles.brand()}>
        <span aria-hidden="true">{shortName}</span>
        <span aria-hidden="true" className={styles.subtitle()}>
          {fullName}
        </span>
        <VisuallyHidden>{fullName}</VisuallyHidden>
      </a>
      <div className={styles.navigation()}>{navigation}</div>
      <div className={styles.tools()}>{tools}</div>
    </header>
  );
};
