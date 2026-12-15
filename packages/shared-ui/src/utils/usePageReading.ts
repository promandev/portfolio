import { useEffect, useState } from 'react';

// A yes-or-no reading of where the visitor is on the page. Asking the browser for the scroll
// position or the height of the page makes it lay everything out on the spot, and doing that while
// the page is still being hydrated freezes it. So the first reading waits for the frame after the
// first paint; later ones follow the scroll and the resize. Until then it is `initial`.
export const usePageReading = (read: () => boolean, initial = false) => {
  const [value, setValue] = useState(initial);

  useEffect(() => {
    const refresh = () => {
      setValue(read());
    };
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(refresh);
    });

    window.addEventListener('scroll', refresh, { passive: true });
    window.addEventListener('resize', refresh);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', refresh);
      window.removeEventListener('resize', refresh);
    };
  }, [read]);

  return value;
};
