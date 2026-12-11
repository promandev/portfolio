import { seededRandom } from '../../../utils/random';

export const skySize = { width: 1440, height: 900 };

export const starField = (count: number, seed: number) => {
  const random = seededRandom(seed);

  return Array.from({ length: count }, (_, id) => ({
    id,
    x: Math.round(random() * skySize.width),
    y: Math.round(random() * skySize.height),
    radius: random() > 0.92 ? 1.6 : 0.8,
    opacity: Number((0.25 + random() * 0.55).toFixed(2)),
  }));
};
