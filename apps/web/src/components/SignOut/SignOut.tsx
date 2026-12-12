'use client';

import { Button } from '@portfolio/shared-ui';
import { useLocale, useTranslations } from 'next-intl';
import { getPathname } from '@/i18n/navigation';

export const SignOut = () => {
  const t = useTranslations('Bridge');
  const locale = useLocale();

  const signOut = async () => {
    await fetch('/api/bridge/session', { method: 'DELETE' });
    window.location.assign(getPathname({ locale, href: '/bridge-access' }));
  };

  return <Button onClick={() => void signOut()}>{t('signOut')}</Button>;
};
