import { useActionState, useEffect, useRef, useState } from 'react';
import { issueFormToken, sendMessage } from '@/server/contact/actions';

export const useContactForm = () => {
  const [state, action, sending] = useActionState(sendMessage, null);
  const [token, setToken] = useState('');
  const requested = useRef(false);
  const form = useRef<HTMLFormElement>(null);

  // Asked for once the visitor starts on the form, not on every page view.
  useEffect(() => {
    const node = form.current;
    const prepare = () => {
      if (requested.current) return;
      requested.current = true;
      issueFormToken().then(setToken, () => {
        requested.current = false;
      });
    };
    node?.addEventListener('focusin', prepare);
    return () => {
      node?.removeEventListener('focusin', prepare);
    };
  }, []);

  // After a rejected send, take the visitor to the first field to correct.
  useEffect(() => {
    if (state?.status === 'invalid') {
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state]);

  return { state, action, sending, token, form };
};
