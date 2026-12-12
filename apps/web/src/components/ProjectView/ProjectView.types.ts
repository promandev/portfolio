import type { ReactNode } from 'react';

export type ProjectViewProps = {
  slug: string;
  headingLevel: 'h1' | 'h2';
  // Replaces the link back to the sectors.
  actions?: ReactNode;
  inDialog?: boolean;
};
