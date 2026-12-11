import { useMemo } from 'react';
import { Lines } from '../shared/Lines';
import { trenchSegments } from './utils/trench';

type TrenchProps = { color: string };

export const Trench = ({ color }: TrenchProps) => {
  const points = useMemo(() => trenchSegments(), []);

  return <Lines points={points} color={color} opacity={0.7} />;
};
