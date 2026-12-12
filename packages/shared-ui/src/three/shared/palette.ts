const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// The scene takes its colours from the theme, so a token change reaches the 3D too.
export const readPalette = () => ({
  void: token('--color-void'),
  surface: token('--color-surface'),
  star: token('--color-ink-soft'),
  line: token('--color-line-strong'),
  accent: token('--color-cyan'),
  amber: token('--color-amber'),
  amberInk: token('--color-amber-ink'),
  signalRed: token('--color-signal-red'),
  signalGreen: token('--color-signal-green'),
});

export type Palette = ReturnType<typeof readPalette>;
