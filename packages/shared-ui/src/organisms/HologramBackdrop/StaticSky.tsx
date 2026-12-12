import { hologramBackdropStyles } from './HologramBackdrop.styles';
import { skySize, starField } from './utils/sky';

const stars = starField(150, 11);
const globe = { x: 1070, y: 470, radius: 320, tilt: 0.18 };
const meridians = [15, 45, 75];
const parallels = [-60, -30, 0, 30, 60];

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const rounded = (value: number) => Math.round(value * 10) / 10;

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
      <g className={styles.globe()} transform={`rotate(-12 ${String(globe.x)} ${String(globe.y)})`}>
        <circle cx={globe.x} cy={globe.y} r={globe.radius} />
        {meridians.map((angle) => (
          <ellipse
            key={angle}
            cx={globe.x}
            cy={globe.y}
            rx={rounded(globe.radius * Math.cos(radians(angle)))}
            ry={globe.radius}
          />
        ))}
        {parallels.map((latitude) => {
          const rx = rounded(globe.radius * Math.cos(radians(latitude)));
          return (
            <ellipse
              key={latitude}
              cx={globe.x}
              cy={rounded(globe.y - globe.radius * Math.sin(radians(latitude)))}
              rx={rx}
              ry={rounded(rx * globe.tilt)}
            />
          );
        })}
      </g>
    </svg>
  );
};
