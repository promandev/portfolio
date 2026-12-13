import { useThree } from '@react-three/fiber';
import { placeGlobe } from './utils/geometry';

type DepthFadeProps = { color: string };

// The camera looks from 10 units away. The far half of the station fades into the void, so the
// dish and the shaft read in front of the lines behind them. It has to sit right under the canvas,
// where it belongs to the scene.
export const DepthFade = ({ color }: DepthFadeProps) => {
  const viewport = useThree((state) => state.viewport);
  const { radius } = placeGlobe(viewport.width, viewport.height);

  return <fog attach="fog" args={[color, 10 - radius * 0.25, 10 + radius * 1.6]} />;
};
