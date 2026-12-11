import type { ComponentPropsWithoutRef } from 'react';

export type ModalDialogProps = Omit<ComponentPropsWithoutRef<'dialog'>, 'onClose' | 'onCancel'> & {
  onDismiss: () => void;
};
