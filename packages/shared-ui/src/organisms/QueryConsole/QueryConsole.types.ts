import type { ReactNode } from 'react';

export type QueryEntry = { id: number; question: string; answer: ReactNode };

export type QueryCommand = { key: string; label: string };

export type QueryConsoleProps = {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  // Called with what the visitor typed, or with the label of a quick command.
  onAsk: (question: string) => void;
  // False while there is nothing to answer with yet.
  ready: boolean;
  entries: readonly QueryEntry[];
  commands: readonly QueryCommand[];
  intro: ReactNode;
  // Shown after the answers: that the data is loading, or that it could not be fetched.
  notice?: ReactNode;
  toggleLabel: string;
  title: string;
  closeLabel: string;
  logLabel: string;
  commandsLabel: string;
  inputLabel: string;
  sendLabel: string;
};
