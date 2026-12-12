export type Direction = 'up' | 'down';

// The same list with one entry moved a place, or unchanged at either end.
export const moved = <Id>(ids: Id[], id: Id, direction: Direction) => {
  const from = ids.indexOf(id);
  const to = from + (direction === 'up' ? -1 : 1);
  if (from < 0 || to < 0 || to >= ids.length) return ids;

  const result = [...ids];
  result.splice(from, 1);
  result.splice(to, 0, id);
  return result;
};

// An identifier made from a name, kept apart from the ones already taken.
export const freeSlug = (name: string, taken: string[]) => {
  const base =
    name
      .normalize('NFD')
      .toLowerCase()
      .replaceAll(/\p{M}/gu, '')
      .split(/[^a-z0-9]+/)
      .filter(Boolean)
      .join('-')
      .slice(0, 60) || 'entry';

  let slug = base;
  for (let next = 2; taken.includes(slug); next += 1) slug = `${base}-${String(next)}`;
  return slug;
};
