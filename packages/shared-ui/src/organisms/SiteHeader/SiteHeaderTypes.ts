import type { ReactNode } from 'react';

export type SiteHeaderProps = {
  homeHref: string;
  shortName: string;
  fullName: string;
  navigation: ReactNode;
  tools: ReactNode;
};
