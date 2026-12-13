import { useState } from 'react';

export type CvDownloadStatus = 'idle' | 'loading' | 'limited' | 'failed';

const fileName = (response: Response, fallback: string) => {
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(
    response.headers.get('Content-Disposition') ?? '',
  );
  return encoded?.[1] ? decodeURIComponent(encoded[1]) : fallback;
};

// The file comes from a POST, so the browser is handed it as a download from memory.
const save = (file: Blob, name: string) => {
  const address = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = address;
  link.download = name;
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(address);
  }, 60_000);
};

export const useCvDownload = (locale: string) => {
  const [status, setStatus] = useState<CvDownloadStatus>('idle');

  const download = async () => {
    setStatus('loading');
    try {
      const response = await fetch(`/api/cv/${locale}`, { method: 'POST' });
      if (response.status === 429) {
        setStatus('limited');
        return;
      }
      if (!response.ok) {
        setStatus('failed');
        return;
      }
      save(await response.blob(), fileName(response, `CV_${locale.toUpperCase()}.pdf`));
      setStatus('idle');
    } catch {
      setStatus('failed');
    }
  };

  return { status, download };
};
