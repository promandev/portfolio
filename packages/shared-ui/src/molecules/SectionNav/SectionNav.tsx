'use client';

import type { MouseEvent } from 'react';
import { sectionNavStyles } from './SectionNav.styles';
import type { SectionNavProps } from './SectionNav.types';

const closeDisclosure = (event: MouseEvent<HTMLAnchorElement>) => {
  event.currentTarget.closest('details')?.removeAttribute('open');
};

export const SectionNav = ({ label, menuLabel, items, className }: SectionNavProps) => {
  const styles = sectionNavStyles();

  return (
    <nav aria-label={label} className={className}>
      <ul className={styles.inline()}>
        {items.map((item) => (
          <li key={item.key}>
            <a href={item.href} className={styles.switch()}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
      <details className={styles.disclosure()}>
        <summary className={styles.summary()}>
          <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" className={styles.icon()}>
            <path d="M1 4h14M1 8h14M1 12h14" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          {menuLabel}
        </summary>
        <ul className={styles.panel()}>
          {items.map((item) => (
            <li key={item.key}>
              <a href={item.href} className={styles.switch()} onClick={closeDisclosure}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
};
