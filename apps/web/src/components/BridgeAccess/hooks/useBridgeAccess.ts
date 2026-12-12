'use client';

import { useLocale } from 'next-intl';
import { useState, type SubmitEvent } from 'react';
import { getPathname } from '@/i18n/navigation';

export type Step = 'password' | 'code' | 'locked';

const endpoints = { password: '/api/bridge/session', code: '/api/bridge/verify' };

export const useBridgeAccess = () => {
  const locale = useLocale();
  const [step, setStep] = useState<Step>('password');
  const [error, setError] = useState<'invalid' | 'expired' | 'failed'>();
  const [minutes, setMinutes] = useState(0);
  const [sending, setSending] = useState(false);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step === 'locked') return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSending(true);
    setError(undefined);

    try {
      const response = await fetch(endpoints[step], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (response.ok && step === 'code') {
        // A full load, so that nothing kept from before the sign-in is shown.
        window.location.assign(getPathname({ locale, href: '/bridge-control' }));
        return;
      }
      if (response.ok) {
        setStep('code');
      } else if (response.status === 429) {
        setMinutes(Math.ceil(Number(response.headers.get('Retry-After') ?? 0) / 60));
        setStep('locked');
      } else {
        const body = (await response.json()) as { error?: string };
        if (body.error === 'expired') setStep('password');
        setError(body.error === 'invalid' || body.error === 'expired' ? body.error : 'failed');
      }
    } catch {
      setError('failed');
    }
    setSending(false);
  };

  return { step, error, minutes, sending, submit };
};
