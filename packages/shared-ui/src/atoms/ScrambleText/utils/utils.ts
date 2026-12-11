export const SCRAMBLE_GLYPHS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789#%&<>/=+';

export const splitWords = (text: string) => text.split(/( +)/);

export const scrambleFrame = (
  text: string,
  progress: number,
  random: () => number = Math.random,
) => {
  const revealed = Math.floor(Math.min(Math.max(progress, 0), 1) * text.length);

  return Array.from(text)
    .map((char, index) =>
      index < revealed || char === ' '
        ? char
        : SCRAMBLE_GLYPHS.charAt(Math.floor(random() * SCRAMBLE_GLYPHS.length)),
    )
    .join('');
};
