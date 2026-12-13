'use client';

import { Button } from '@portfolio/shared-ui';
import { useLocale, useTranslations } from 'next-intl';
import { cvDownloadStyles } from './CvDownload.styles';
import { DownloadIcon } from './DownloadIcon';
import { useCvDownload } from './hooks/useCvDownload';

// The CV in the language of the page.
export const CvDownload = ({ className }: { className?: string }) => {
  const t = useTranslations('Cv');
  const locale = useLocale();
  const { status, download } = useCvDownload(locale);
  const styles = cvDownloadStyles();

  return (
    <div className={styles.root({ className })}>
      <Button
        disabled={status === 'loading'}
        onClick={() => {
          void download();
        }}
      >
        <DownloadIcon className={styles.icon()} />
        {status === 'loading' ? t('preparing') : t('download')}
      </Button>
      <p aria-live="polite" className={styles.status()}>
        {status === 'limited' && t('limited')}
        {status === 'failed' && t('failed')}
      </p>
    </div>
  );
};
