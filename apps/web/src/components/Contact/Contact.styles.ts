import { tv } from 'tailwind-variants';

export const contactStyles = tv({
  slots: {
    plate: 'scroll-mt-4',
    columns: 'mt-6 grid gap-8 pb-4 laptop:grid-cols-2',
    noScript: 'mt-5 hidden text-amber-ink noscript:block',
    links: 'mt-6 flex flex-wrap gap-x-6 gap-y-2',
    link: 'inline-flex min-h-11 items-center text-ink underline decoration-amber/60 hover:text-amber-ink hover:decoration-amber',
    reveal: 'mt-6 noscript:hidden',
    // A halo and a glint draw the eye to the button until the visitor points at it or focuses it.
    beacon: [
      'relative isolate inline-flex',
      'before:bevel before:absolute before:inset-0 before:-z-10 before:bg-cyan before:opacity-0 before:[--bevel:8px]',
      'motion-safe:before:animate-beacon-ring hover:before:animate-none has-focus-visible:before:animate-none',
    ],
    beaconButton: [
      'relative overflow-hidden',
      'after:pointer-events-none after:absolute after:inset-y-0 after:left-0 after:w-1/4 after:-skew-x-12',
      'after:-translate-x-full after:bg-linear-to-r after:from-transparent after:via-ink/60 after:to-transparent',
      'motion-safe:after:animate-beacon-glint hover:after:animate-none focus-visible:after:animate-none',
    ],
    cv: 'mt-4 items-start',
    details: 'mt-4 flex flex-col gap-1 font-mono text-base',
    status: 'mt-3 text-amber-ink',
    form: 'flex flex-col gap-4 noscript:hidden',
    formTitle: 'font-display text-lg font-bold tracking-widest text-ink uppercase',
    trap: 'sr-only',
    submit: 'self-start',
    outcome: 'min-h-6 text-amber-ink',
  },
});
