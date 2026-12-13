'use client';

import { useSelectedLayoutSegment } from 'next/navigation';
import { Backdrop } from './Backdrop';

// Every page under the home page has the station behind it. The home page flies its own trench, and
// the panel keeps a plain background to work on.
export const PageBackdrop = () => {
  const segment = useSelectedLayoutSegment();
  if (segment === null || segment.startsWith('bridge-')) return null;

  return <Backdrop />;
};
