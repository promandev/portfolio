import { locales } from '@portfolio/i18n';
import { getSessionCookie } from 'better-auth/cookies';
import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const handleLocale = createMiddleware(routing);
const panel = new RegExp(`^/(${locales.join('|')})/bridge-control(/|$)`);

export default function proxy(request: NextRequest) {
  // Only saves a render to visitors without a cookie: the panel checks the session itself.
  const locale = panel.exec(request.nextUrl.pathname)?.[1];
  if (locale && !getSessionCookie(request)) {
    return NextResponse.redirect(new URL(`/${locale}/bridge-access`, request.url));
  }

  return handleLocale(request);
}

export const config = {
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
};
