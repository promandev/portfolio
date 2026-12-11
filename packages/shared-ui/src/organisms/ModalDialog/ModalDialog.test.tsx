import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ModalDialog } from './ModalDialog';

// jsdom has the element but not its modal behaviour, which the browser tests cover.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
});

describe('ModalDialog', () => {
  it('opens at once and asks to be dismissed on Escape', () => {
    const onDismiss = vi.fn();
    render(
      <ModalDialog aria-label="Colliers" onDismiss={onDismiss}>
        Maps
      </ModalDialog>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Colliers' });
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
