import { trenchBackdropStyles } from './TrenchBackdrop.styles';
import { skySize, trenchSky } from './utils/sky';

const bands = trenchSky();

export const TrenchSky = () => {
  const styles = trenchBackdropStyles();

  return (
    <svg
      viewBox={`0 0 ${String(skySize.width)} ${String(skySize.height)}`}
      preserveAspectRatio="xMidYMid slice"
      focusable="false"
      className={styles.sky()}
    >
      <g className={styles.line()}>
        {bands.map(({ opacity, path }) => (
          <path key={opacity} d={path} strokeOpacity={opacity} />
        ))}
      </g>
    </svg>
  );
};
