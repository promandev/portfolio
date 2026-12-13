import type { getPathname } from '@/i18n/navigation';

type Href = Parameters<typeof getPathname>[0]['href'];

export type LanguageLinksProps = {
  // The page as the router names it, with the values of its dynamic segments.
  pathname: string;
  params?: Record<string, string | string[] | undefined>;
};

export type { Href };
