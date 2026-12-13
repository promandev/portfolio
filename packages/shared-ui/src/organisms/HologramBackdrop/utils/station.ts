import { stationParts, type Point, type Polyline } from '../../../utils/station';

// Where the still station sits in the sky, and the same tilt the scene gives it.
export const stillStation = { x: 1070, y: 470, radius: 320, tiltX: 0.32, tiltZ: -0.2 };

const orbit = { radius: 1.36, tiltX: 0.22, tiltZ: 0.12 };

// First about z, then about x, the order the scene applies a rotation in.
const tilted = ([x, y, z]: Point, tiltX: number, tiltZ: number): Point => {
  const across = x * Math.cos(tiltZ) - y * Math.sin(tiltZ);
  const up = x * Math.sin(tiltZ) + y * Math.cos(tiltZ);
  return [
    across,
    up * Math.cos(tiltX) - z * Math.sin(tiltX),
    up * Math.sin(tiltX) + z * Math.cos(tiltX),
  ];
};

const orbitLine = (steps: number): Polyline =>
  Array.from({ length: steps + 1 }, (_, step) => {
    const angle = (step / steps) * Math.PI * 2;
    return tilted(
      [orbit.radius * Math.cos(angle), 0, orbit.radius * Math.sin(angle)],
      orbit.tiltX,
      orbit.tiltZ,
    );
  });

// Splits each line where it passes behind the centre, keeping the piece that crosses on both sides.
const split = (lines: Polyline[]) => {
  const front: Polyline[] = [];
  const back: Polyline[] = [];

  for (const line of lines) {
    let run: Polyline = [];
    line.forEach((point, index) => {
      const previous = line[index - 1];
      run.push(point);
      if (previous && previous[2] >= 0 !== point[2] >= 0) {
        (previous[2] >= 0 ? front : back).push(run);
        run = [point];
      }
    });
    const last = line.at(-1);
    if (last && run.length > 1) (last[2] >= 0 ? front : back).push(run);
  }

  return { front, back };
};

// Whole units of the sky, written relative to the point before, keep the markup short.
const path = (lines: Polyline[]) =>
  lines
    .map((line) => {
      const points = line.map(([x, y]) => [
        Math.round(stillStation.x + x * stillStation.radius),
        Math.round(stillStation.y - y * stillStation.radius),
      ]);
      return points
        .map(([x = 0, y = 0], index) => {
          const [fromX = 0, fromY = 0] = points[index - 1] ?? [];
          return index === 0
            ? `M${String(x)} ${String(y)}`
            : `l${String(x - fromX)} ${String(y - fromY)}`;
        })
        .join('');
    })
    .join('');

// The scene on its first frame, flattened into paths for the still sky.
export const stillStationPaths = (steps: number) => {
  const parts = stationParts(steps);
  const turn = (lines: Polyline[]) =>
    lines.map((line) => line.map((point) => tilted(point, stillStation.tiltX, stillStation.tiltZ)));

  const surface = split(turn(parts.grid));
  const rings = split(turn([...parts.trench, orbitLine(steps)]));

  return {
    surface: path(surface.front),
    hidden: path([...surface.back, ...rings.back]),
    rings: path(rings.front),
    dish: path(split(turn([...parts.rim, ...parts.bowl])).front),
    inside: path(turn([...parts.shaft, ...parts.axis, ...parts.core])),
  };
};
