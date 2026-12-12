'use client';

import { ModalDialog } from '@portfolio/shared-ui';
import { useRouter } from 'next/navigation';
import type { ProjectDialogProps } from './ProjectDialog.types';

export const ProjectDialog = ({ titleId, children }: ProjectDialogProps) => {
  const router = useRouter();

  return (
    <ModalDialog
      aria-labelledby={titleId}
      onDismiss={() => {
        router.back();
      }}
    >
      {children}
    </ModalDialog>
  );
};
