import { useState } from 'react';

type Details = { email: string; phone: string };

export type RevealState =
  { status: 'idle' | 'loading' | 'limited' | 'failed' } | ({ status: 'shown' } & Details);

export const useContactReveal = () => {
  const [state, setState] = useState<RevealState>({ status: 'idle' });

  const reveal = async () => {
    setState({ status: 'loading' });
    try {
      const response = await fetch('/api/contact/reveal', { method: 'POST' });
      if (response.status === 429) setState({ status: 'limited' });
      else if (!response.ok) setState({ status: 'failed' });
      else setState({ status: 'shown', ...((await response.json()) as Details) });
    } catch {
      setState({ status: 'failed' });
    }
  };

  return { state, reveal };
};
