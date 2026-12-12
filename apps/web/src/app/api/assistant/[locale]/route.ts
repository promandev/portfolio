import { NextResponse } from 'next/server';
import { hasLocale } from 'next-intl';
import { buildIndex } from '@/assistant/buildIndex';
import { routing } from '@/i18n/routing';
import { getSiteContent } from '@/server/content';

// One file per language, prerendered like the pages and refreshed with them when content changes.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function GET(_request: Request, { params }: RouteContext<'/api/assistant/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return new NextResponse(null, { status: 404 });

  return NextResponse.json(buildIndex(await getSiteContent(), locale));
}
