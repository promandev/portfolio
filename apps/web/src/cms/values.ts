import type { LocalizedText, Period, PointInTime } from '@portfolio/db/types';
import { z } from 'zod';

// What a form sends, checked and turned into what the database keeps. The messages are keys that
// the panel translates.

// Control characters other than line breaks and tabs have no place in a text.
const clean = (value: string) => value.replaceAll(/[^\P{Cc}\n\t]/gu, '').trim();

export const optionalText = (max = 200) =>
  z.string().transform(clean).pipe(z.string().max(max, 'tooLong'));

export const text = (max = 200) =>
  z.string().transform(clean).pipe(z.string().min(1, 'required').max(max, 'tooLong'));

export const localized = (max = 200) => z.object({ es: text(max), en: text(max) });

// It may be empty in both languages; written in one, the other is asked for.
export const bothOrNeither = (max = 200) =>
  z.object({ es: optionalText(max), en: optionalText(max) }).superRefine(({ es, en }, context) => {
    if (es && !en) context.addIssue({ code: 'custom', message: 'required', path: ['en'] });
    if (en && !es) context.addIssue({ code: 'custom', message: 'required', path: ['es'] });
  });

// Left empty it is nothing.
export const optionalLocalized = (max = 200) =>
  bothOrNeither(max).transform((value): LocalizedText | null => (value.es ? value : null));

const webAddress = z.url({ protocol: /^https?$/ });
const isWebAddress = (value: string) => webAddress.safeParse(value).success;

export const url = text(500).refine(isWebAddress, 'url');

export const optionalUrl = optionalText(500)
  .refine((value) => !value || isWebAddress(value), 'url')
  .transform((value) => value || null);

const point = /^(\d{4})(?:-(0[1-9]|1[0-2]))?$/;

const toPoint = (value: string): PointInTime => {
  const [, year, month] = point.exec(value) ?? [];
  return month ? { year: Number(year), month: Number(month) } : { year: Number(year) };
};

// Years and months compare as text, since the year always has four digits.
export const period = z
  .object({
    start: z.string().trim().regex(point, 'period'),
    end: z
      .string()
      .trim()
      .refine((value) => !value || point.test(value), 'period'),
  })
  .refine(({ start, end }) => !end || end >= start, { error: 'periodOrder', path: ['end'] })
  .transform(({ start, end }): Period => ({
    start: toPoint(start),
    end: end ? toPoint(end) : null,
  }));

export const fromPoint = ({ year, month }: PointInTime) =>
  month ? `${String(year)}-${String(month).padStart(2, '0')}` : String(year);

export const fromPeriod = ({ start, end }: Period) => ({
  start: fromPoint(start),
  end: end ? fromPoint(end) : '',
});

export const wholeNumber = (max: number) =>
  z
    .string()
    .trim()
    .refine((value) => /^\d+$/.test(value) && Number(value) <= max, 'number')
    .transform(Number);

// Written separated by commas.
export const tags = optionalText(500).transform((value) =>
  value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean),
);
