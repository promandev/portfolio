import { tv } from 'tailwind-variants';

export const queryConsoleStyles = tv({
  slots: {
    toggle: [
      'fixed right-4 bottom-4 z-40 inline-flex size-11 cursor-pointer items-center justify-center',
      'isolate bevel bg-void/90 text-amber-ink backdrop-blur-sm [--bevel:10px]',
      'before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bevel-ring before:bg-amber/55 before:[--bevel:10px]',
      'hover:bg-amber/10 hover:text-amber hover:before:bg-amber',
      'focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-amber',
      // A phone has no room to spare on the first view: the toggle shows once it is left behind,
      // or when it takes the focus.
      'max-tablet:data-[first-view=true]:pointer-events-none max-tablet:data-[first-view=true]:opacity-0',
      'max-tablet:data-[first-view=true]:focus-visible:pointer-events-auto max-tablet:data-[first-view=true]:focus-visible:opacity-100',
      'motion-safe:transition-opacity motion-safe:duration-300',
    ],
    icon: 'size-5',
    // The whole screen on a phone; from tablets up, a plate above its own toggle.
    panel: [
      'fixed inset-0 z-40 m-0 flex h-dvh max-h-none w-screen max-w-none flex-col gap-3',
      'border-0 bg-void p-4 text-ink backdrop:bg-void',
      'tablet:inset-auto tablet:right-4 tablet:bottom-[4.25rem] tablet:h-[min(36rem,calc(100dvh-6rem))]',
      'tablet:w-96 tablet:border tablet:border-amber/55',
    ],
    header: 'flex items-center justify-between gap-3 border-b border-line-strong pb-2',
    title: 'font-display text-base font-bold tracking-widest uppercase',
    close: 'px-3 text-sm',
    log: [
      'relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain pr-1',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber',
    ],
    intro: 'text-sm text-ink-muted',
    entry: 'flex flex-col gap-2',
    question:
      'font-mono text-xs font-semibold tracking-[0.12em] text-amber-ink uppercase before:content-[">_"]',
    commands: 'flex flex-wrap gap-2',
    command: 'px-2.5 text-sm tracking-wide',
    form: 'flex items-end gap-2',
    field: 'min-w-0 flex-1',
    send: 'px-3 text-base',
  },
});
