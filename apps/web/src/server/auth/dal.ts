import 'server-only';
import { isAdminSession } from '@portfolio/auth';
import { headers } from 'next/headers';
import { getLocale } from 'next-intl/server';
import { redirect } from '@/i18n/navigation';
import { authEnv } from '../env';
import { getAuth } from './auth';

// The real check: the proxy only looks for a cookie. Every page and action of the panel calls it.
export const requireAdmin = async () => {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (session && isAdminSession(session, authEnv().ADMIN_EMAIL)) return session.user;

  return redirect({ href: '/bridge-access', locale: await getLocale() });
};
