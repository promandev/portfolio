'use client';

import { useLocale } from 'next-intl';
import { useState, useTransition } from 'react';
import { getPathname } from '@/i18n/navigation';
import type { CmsResult } from '@/server/cms/actions';

export type Outcome = CmsResult['status'] | null;

// Runs an action of the panel, keeps what it answered and sends an expired session to sign in.
export const useCmsAction = () => {
  const locale = useLocale();
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [running, startTransition] = useTransition();

  const run = (action: () => Promise<CmsResult>, done?: (result: CmsResult) => void) => {
    setOutcome(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.status === 'unauthorized') {
          window.location.assign(getPathname({ locale, href: '/bridge-access' }));
          return;
        }
        setOutcome(result.status);
        done?.(result);
      } catch {
        setOutcome('failed');
      }
    });
  };

  return { outcome, running, run };
};
