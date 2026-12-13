'use client';

import { useEffect, useRef, useState } from 'react';

type PlateScanProps = { className: string };

// A line of light crosses the plate once, the first time it comes into view, like an instrument
// coming online. Decoration only: the plate reads the same without it.
export const PlateScan = ({ className }: PlateScanProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setScanning(true);
      },
      { threshold: 0.25 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-scanning={scanning ? '' : undefined}
      className={className}
    />
  );
};
