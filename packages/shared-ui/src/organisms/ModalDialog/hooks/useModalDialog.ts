import { useLayoutEffect, useRef, type SyntheticEvent } from 'react';

export const useModalDialog = (onDismiss: () => void) => {
  const ref = useRef<HTMLDialogElement>(null);
  const closingOurselves = useRef(false);

  // The router can hide the page without unmounting it, so closing happens in the cleanup too.
  useLayoutEffect(() => {
    const dialog = ref.current;
    closingOurselves.current = false;
    if (dialog && !dialog.open) dialog.showModal();

    return () => {
      closingOurselves.current = true;
      dialog?.close();
    };
  }, []);

  return {
    ref,
    // Escape asks to leave; whoever owns the dialog decides how.
    onCancel: (event: SyntheticEvent) => {
      event.preventDefault();
      onDismiss();
    },
    // Browsers close it anyway on a second Escape.
    onClose: () => {
      if (!closingOurselves.current && !ref.current?.open) onDismiss();
    },
  };
};
