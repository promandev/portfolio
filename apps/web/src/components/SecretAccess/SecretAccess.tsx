'use client';

import { useCallback } from 'react';
import { useRouter } from '@/i18n/navigation';
import { useSecretAccess } from './hooks/useSecretAccess';

// Renders nothing: it only listens for the way into the panel.
export const SecretAccess = () => {
  const router = useRouter();
  const open = useCallback(() => {
    router.push('/bridge-access');
  }, [router]);
  useSecretAccess(open);

  return null;
};
