'use client';

import { ModalDialog } from '@portfolio/shared-ui';
import { useRouter } from 'next/navigation';
import { Backdrop } from '@/components/Backdrop';
import type { ProjectDialogProps } from './ProjectDialog.types';

// It covers the home page, so it brings the station the project page has behind it.
export const ProjectDialog = ({ titleId, children }: ProjectDialogProps) => {
  const router = useRouter();

  return (
    <ModalDialog
      aria-labelledby={titleId}
      onDismiss={() => {
        router.back();
      }}
    >
      <Backdrop />
      {children}
    </ModalDialog>
  );
};
