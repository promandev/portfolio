import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';

const subscribeVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange);
  return () => {
    document.removeEventListener('visibilitychange', onChange);
  };
};

const tabIsVisible = () => document.visibilityState === 'visible';

// A modal dialog takes the whole screen: a scene outside it would draw for nobody.
const coveredByDialog = (node: Element) =>
  Array.from(document.querySelectorAll('dialog')).some(
    (dialog) => dialog.open && dialog.matches(':modal') && !dialog.contains(node),
  );

// True while the observed area is on screen, the tab is in front and no modal dialog covers it.
export const useRenderActivity = (stage: RefObject<Element | null>) => {
  const visible = useSyncExternalStore(subscribeVisibility, tabIsVisible, () => true);
  const [onScreen, setOnScreen] = useState(true);
  const [covered, setCovered] = useState(false);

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

  useEffect(() => {
    const node = stage.current;
    if (!node) return;

    const check = () => {
      setCovered(coveredByDialog(node));
    };
    const observer = new MutationObserver(check);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['open'],
    });
    check();

    return () => {
      observer.disconnect();
    };
  }, [stage]);

  return visible && onScreen && !covered;
};
