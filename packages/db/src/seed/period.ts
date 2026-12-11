import type { Period, PointInTime } from '../types';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].concat([
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]);

const parsePoint = (value: string): PointInTime => {
  const match = /^(?:([A-Z][a-z]{2}) )?(\d{4})$/.exec(value);
  const month = match?.[1] ? months.indexOf(match[1]) + 1 : undefined;
  if (!match || month === 0) throw new Error(`Unknown date: ${value}`);

  const year = Number(match[2]);
  return month ? { year, month } : { year };
};

// Reads the "Aug 2024 -- Present", "2025 -- 2026" and "2019" forms of the profile.
export const parsePeriod = (value: string): Period => {
  const [from = '', to = from] = value.split(' -- ');
  return { start: parsePoint(from), end: to === 'Present' ? null : parsePoint(to) };
};
