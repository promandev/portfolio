import { useEffect, useRef } from 'react';

// Where the scene should drift to, from the mouse and the scroll position. Read once per frame.
export const useParallaxTarget = () => {
  const target = useRef({ x: 0, y: 0, scroll: 0 });

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      target.current.x = event.clientX / window.innerWidth - 0.5;
      target.current.y = event.clientY / window.innerHeight - 0.5;
    };
    const onScroll = () => {
      target.current.scroll = window.scrollY / window.innerHeight;
    };

    onScroll();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return target;
};
