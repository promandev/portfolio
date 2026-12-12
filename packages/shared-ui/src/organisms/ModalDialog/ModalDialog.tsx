'use client';

import { useModalDialog } from './hooks/useModalDialog';
import { modalDialogStyles } from './ModalDialog.styles';
import type { ModalDialogProps } from './ModalDialog.types';

// A native modal dialog: the browser keeps the focus inside and gives it back on close.
export const ModalDialog = ({ onDismiss, className, children, ...props }: ModalDialogProps) => {
  const dialog = useModalDialog(onDismiss);

  return (
    <dialog {...props} {...dialog} className={modalDialogStyles({ className })}>
      {children}
    </dialog>
  );
};
