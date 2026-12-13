import { hologramBackdropStyles } from './HologramBackdrop.styles';
import { skySize, starField } from './utils/sky';
import { stillStationPaths } from './utils/station';

const stars = starField(150, 11);
const station = stillStationPaths(40);

export const StaticSky = () => {
  const styles = hologramBackdropStyles();

  return (
    <svg
      viewBox={`0 0 ${String(skySize.width)} ${String(skySize.height)}`}
      preserveAspectRatio="xMaxYMid slice"
      focusable="false"
      className={styles.sky()}
    >
      <g className={styles.stars()}>
        {stars.map((star) => (
          <circle key={star.id} cx={star.x} cy={star.y} r={star.radius} opacity={star.opacity} />
        ))}
      </g>
      <g className={styles.globe()}>
        <path d={station.hidden} opacity={0.35} />
        <path d={station.surface} />
        <path d={station.inside} className={styles.detail()} opacity={0.7} />
        <path d={station.rings} className={styles.detail()} />
        <path d={station.dish} className={styles.detail()} />
      </g>
    </svg>
  );
};
