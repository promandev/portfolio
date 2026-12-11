import type { Period, PointInTime } from '@portfolio/db';
import type { Locale } from '@portfolio/i18n';

const formatPoint = ({ year, month }: PointInTime, locale: Locale) =>
  month
    ? new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
        Date.UTC(year, month - 1),
      )
    : String(year);

export const formatPeriod = ({ start, end }: Period, locale: Locale, present: string) => {
  const from = formatPoint(start, locale);
  const to = end ? formatPoint(end, locale) : present;
  return from === to ? from : `${from} – ${to}`;
};

export const sentences = (text: string, count: number) => text.split(/(?<=\.)\s+/).slice(0, count);

export const sectorNumber = (index: number) => String(index + 1).padStart(2, '0');
