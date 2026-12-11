'use client';

import { Button } from '@portfolio/shared-ui';
import { useRouter } from 'next/navigation';

export const CloseButton = ({ label }: { label: string }) => {
  const router = useRouter();

  return (
    <Button
      onClick={() => {
        router.back();
      }}
    >
      {label}
    </Button>
  );
};
