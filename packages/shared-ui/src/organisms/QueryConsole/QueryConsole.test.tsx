import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { QueryConsole } from './QueryConsole';
import type { QueryConsoleProps } from './QueryConsole.types';

// jsdom has the element but neither its behaviour nor media queries, which the browser tests cover.
beforeAll(() => {
  HTMLDialogElement.prototype.show = function show() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
  window.matchMedia = () => ({ matches: false }) as MediaQueryList;
});

const setup = (changes: Partial<QueryConsoleProps> = {}) => {
  const props: QueryConsoleProps = {
    open: true,
    ready: true,
    onOpen: vi.fn(),
    onClose: vi.fn(),
    onAsk: vi.fn(),
    entries: [{ id: 0, question: 'Colliers', answer: <p>Maps</p> }],
    commands: [{ key: 'stack', label: 'Stack' }],
    intro: 'Ask',
    toggleLabel: 'Open terminal',
    title: 'Terminal',
    closeLabel: 'Close terminal',
    logLabel: 'Conversation',
    commandsLabel: 'Quick queries',
    inputLabel: 'Question',
    sendLabel: 'Send',
    ...changes,
  };
  render(<QueryConsole {...props} />);
  return props;
};

const write = (value: string) => {
  fireEvent.change(screen.getByRole('textbox', { name: 'Question' }), { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
};

describe('QueryConsole', () => {
  it('is only its toggle until it is opened', () => {
    const { onOpen } = setup({ open: false });

    expect(screen.queryByRole('dialog')).toBeNull();
    const toggle = screen.getByRole('button', { name: 'Open terminal' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggle);
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('opens on the question field, with what has been said', () => {
    setup();

    expect(screen.getByRole('dialog', { name: 'Terminal' })).toBeTruthy();
    expect(screen.getByRole('log', { name: 'Conversation' }).textContent).toContain('Maps');
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Question' }));
  });

  it('asks what was typed, trimmed, and clears the field', () => {
    const { onAsk } = setup();

    write('  react ');

    expect(onAsk).toHaveBeenCalledWith('react');
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Question' }).value).toBe('');
  });

  it('asks a quick command by its label', () => {
    const { onAsk } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Stack' }));

    expect(onAsk).toHaveBeenCalledWith('Stack');
  });

  it('keeps the question while there is nothing to answer with', () => {
    const { onAsk } = setup({ ready: false });

    write('react');

    expect(onAsk).not.toHaveBeenCalled();
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Question' }).value).toBe('react');
  });

  it('asks to close on Escape, on its button and on following a link', () => {
    const { onClose } = setup({
      entries: [{ id: 0, question: 'AXPO', answer: <a href="#arsenal">Arsenal</a> }],
    });

    fireEvent.keyDown(document.body, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Close terminal' }));
    fireEvent.click(screen.getByRole('link', { name: 'Arsenal' }));

    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('leaves Escape to another dialog over the page', () => {
    const { onClose } = setup();
    const other = document.body.appendChild(document.createElement('dialog'));

    fireEvent.keyDown(other, { key: 'Escape' });

    expect(onClose).not.toHaveBeenCalled();
    other.remove();
  });
});
