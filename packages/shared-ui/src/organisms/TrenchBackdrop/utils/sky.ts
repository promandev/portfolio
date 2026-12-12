export const skySize = { width: 1440, height: 900 };

export type SkyBand = { opacity: number; path: string };

const view = { x: skySize.width / 2, y: skySize.height * 0.46, focal: skySize.width * 0.62 };
const trench = { gap: 0.85, rings: 14, floor: 0.62, top: -1.1, wall: 1.15 };

const round = (value: number) => Math.round(value * 10) / 10;
const fog = (depth: number) => Math.max(0, Math.min(0.9, 1.5 / depth ** 0.85 - 0.08));

// The trench seen from its mouth in one-point perspective, as a few paths grouped by how much the
// distance has faded them. Drawn once, so it costs nothing to keep on screen.
export const trenchSky = (): SkyBand[] => {
  const bands = new Map<number, string>();
  const project = (x: number, y: number, depth: number) =>
    `${String(round(view.x + (x * view.focal) / depth))} ${String(round(view.y + (y * view.focal) / depth))}`;
  const draw = (from: [number, number, number], to: [number, number, number], opacity: number) => {
    const key = Math.round(opacity * 6) / 6;
    if (key <= 0) return;
    bands.set(key, `${bands.get(key) ?? ''}M${project(...from)}L${project(...to)}`);
  };
  const { gap, floor, top, wall } = trench;

  for (let ring = 0; ring < trench.rings; ring += 1) {
    const near = 0.8 + ring * gap;
    const far = near + gap;
    const opacity = fog(near);
    const portal = ring % 6 === 0 && ring > 0;

    draw([-wall, floor, near], [wall, floor, near], opacity);
    for (const side of [-1, 1]) {
      draw([side * wall, floor, near], [side * wall, top, near], opacity);
      draw([side * wall, top, near], [side * wall, top, far], opacity);
      draw([side * wall, floor, near], [side * wall, floor, far], opacity);
      draw([side * wall, -0.25, near], [side * wall, -0.25, far], opacity / 2);
      draw([side * 0.38, floor, near], [side * 0.38, floor, far], opacity / 2);
      draw([side * wall, 0.4, near + 0.12], [side * wall, 0.4, far - 0.12], fog(far) * 0.7);
    }
    if (portal) draw([-wall, top, near], [wall, top, near], opacity);
  }

  return [...bands].map(([opacity, path]) => ({ opacity, path }));
};
