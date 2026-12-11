import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';

const subscribeVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange);
  return () => {
    document.removeEventListener('visibilitychange', onChange);
  };
};

const tabIsVisible = () => document.visibilityState === 'visible';

// True while the observed area is on screen and the tab is in front.
export const useRenderActivity = (stage: RefObject<Element | null>) => {
  const visible = useSyncExternalStore(subscribeVisibility, tabIsVisible, () => true);
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;

    const observer = new IntersectionObserver((entries) => {
      setOnScreen(entries.some((entry) => entry.isIntersecting));
    });
    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [stage]);

  return visible && onScreen;
};
