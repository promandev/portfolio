import 'server-only';
import { isAdminSession } from '@portfolio/auth';
import { headers } from 'next/headers';
import { getLocale } from 'next-intl/server';
import { redirect } from '@/i18n/navigation';
import { authEnv } from '../env';
import { getAuth } from './auth';

// The real check: the proxy only looks for a cookie. Server actions use this one, since they
// cannot tell which language to redirect to.
export const currentAdmin = async () => {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  return session && isAdminSession(session, authEnv().ADMIN_EMAIL) ? session.user : null;
};

// Every page of the panel calls it.
export const requireAdmin = async () => {
  const admin = await currentAdmin();
  return admin ?? redirect({ href: '/bridge-access', locale: await getLocale() });
};
