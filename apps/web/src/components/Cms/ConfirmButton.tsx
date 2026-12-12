'use client';

import { Button } from '@portfolio/shared-ui';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

type ConfirmButtonProps = {
  label: string;
  name: string;
  disabled?: boolean;
  onConfirm: () => void;
};

// Deleting asks once more, in place. Focus goes to the harmless choice.
export const ConfirmButton = ({ label, name, disabled, onConfirm }: ConfirmButtonProps) => {
  const t = useTranslations('Cms');
  const [asking, setAsking] = useState(false);
  const group = useRef<HTMLSpanElement>(null);
  const answered = useRef(false);

  useEffect(() => {
    if (asking) group.current?.querySelector<HTMLButtonElement>('[data-cancel]')?.focus();
    else if (answered.current) group.current?.querySelector<HTMLButtonElement>('button')?.focus();
  }, [asking]);

  const answer = (confirmed: boolean) => {
    answered.current = !confirmed;
    setAsking(false);
    if (confirmed) onConfirm();
  };

  return (
    <span ref={group} className="contents">
      {asking ? (
        <>
          <Button
            aria-label={t('confirmNamed', { name })}
            onClick={() => {
              answer(true);
            }}
          >
            {t('confirm')}
          </Button>
          <Button
            data-cancel
            onClick={() => {
              answer(false);
            }}
          >
            {t('cancel')}
          </Button>
        </>
      ) : (
        <Button
          aria-label={t('named', { action: label, name: name })}
          disabled={disabled}
          onClick={() => {
            setAsking(true);
          }}
        >
          {label}
        </Button>
      )}
    </span>
  );
};
