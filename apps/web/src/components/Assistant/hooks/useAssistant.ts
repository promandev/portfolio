'use client';

import type { Locale } from '@portfolio/i18n';
import { useRef, useState } from 'react';
import { createAssistant } from '@/assistant/engine';
import type { Assistant, AssistantIndex, Reply } from '@/assistant/types';

type Exchange = { id: number; question: string; reply: Reply };

// The data is one static file, asked for the first time the panel opens. Every question after
// that is answered here, in the browser.
export const useAssistant = (locale: Locale) => {
  const [open, setOpen] = useState(false);
  const [assistant, setAssistant] = useState<Assistant | null>(null);
  const [failed, setFailed] = useState(false);
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const loading = useRef(false);

  const load = async () => {
    if (loading.current) return;
    loading.current = true;
    setFailed(false);
    try {
      const response = await fetch(`/api/assistant/${locale}`);
      if (!response.ok) throw new Error(`The index answered ${String(response.status)}`);
      setAssistant(createAssistant((await response.json()) as AssistantIndex));
    } catch {
      setFailed(true);
    } finally {
      loading.current = false;
    }
  };

  return {
    open,
    ready: assistant !== null,
    failed,
    exchanges,
    retry: () => void load(),
    show: () => {
      setOpen(true);
      if (!assistant) void load();
    },
    hide: () => {
      setOpen(false);
    },
    ask: (question: string) => {
      if (!assistant) return;
      const reply = assistant.ask(question);
      setExchanges((before) => [...before, { id: before.length, question, reply }]);
    },
  };
};
