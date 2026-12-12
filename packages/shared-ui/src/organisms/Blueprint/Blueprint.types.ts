import type { ReactNode } from 'react';

export type BlueprintProps = {
  titleId: string;
  headingLevel?: 'h1' | 'h2';
  title: string;
  subtitle: string;
  code?: string;
  actions?: ReactNode;
  missionLabel: string;
  mission: { key: string; content: ReactNode }[];
  layersLabel: string;
  layers: { name: string; technologies: string[] }[];
  children?: ReactNode;
};
