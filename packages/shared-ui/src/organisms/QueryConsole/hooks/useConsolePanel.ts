import { useEffect, useEffectEvent, useLayoutEffect, useRef, type RefObject } from 'react';

// Under the tablet breakpoint the panel takes the whole screen, so it has to be modal there.
const phone = '(width < 48rem)';

// The behaviour of the open panel: how it opens, closes and follows what is said in it.
export const useConsolePanel = (
  toggle: RefObject<HTMLButtonElement | null>,
  onClose: () => void,
  answers: number,
) => {
  const panel = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(onClose);

  useLayoutEffect(() => {
    const dialog = panel.current;
    const opener = toggle.current;
    if (dialog && !dialog.open) {
      if (window.matchMedia(phone).matches) dialog.showModal();
      else dialog.show();
      dialog.querySelector('input')?.focus();
    }

    return () => {
      dialog?.close();
      // The browser gives the focus back on its own when it was inside; this covers the rest.
      if (document.activeElement === document.body) opener?.focus({ preventScroll: true });
    };
  }, [toggle]);

  useEffect(() => {
    // Another dialog over the page has its own Escape.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const owner = event.target instanceof Element ? event.target.closest('dialog') : null;
      if (owner && owner !== panel.current) return;
      event.preventDefault();
      close();
    };
    // Following a link leads somewhere else on the site, which the panel would hide. It is heard
    // on the window, after whoever handles the link: closing any sooner would take the link away.
    const onClick = (event: MouseEvent) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (link && panel.current?.contains(link)) close();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('click', onClick);
    };
  }, []);

  // A new answer is read from its question down.
  useEffect(() => {
    const entries = log.current?.querySelectorAll<HTMLElement>('[data-entry]');
    const last = entries?.[entries.length - 1];
    if (log.current && last) log.current.scrollTop = last.offsetTop;
  }, [answers]);

  return { panel, log };
};
