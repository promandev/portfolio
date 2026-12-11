import { useEffect, type RefObject } from 'react';

type Triggers = { onView: boolean; onInteraction: boolean };

export const useScrambleTriggers = (
  ref: RefObject<HTMLElement | null>,
  play: () => void,
  { onView, onInteraction }: Triggers,
) => {
  useEffect(() => {
    const node = ref.current;
    if (!node || !onView) return;

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      play();
    });
    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [ref, play, onView]);

  useEffect(() => {
    const node = ref.current;
    if (!node || !onInteraction) return;
    const host = node.closest<HTMLElement>('a, button, [tabindex]') ?? node;

    host.addEventListener('pointerenter', play);
    host.addEventListener('focus', play);

    return () => {
      host.removeEventListener('pointerenter', play);
      host.removeEventListener('focus', play);
    };
  }, [ref, play, onInteraction]);
};
