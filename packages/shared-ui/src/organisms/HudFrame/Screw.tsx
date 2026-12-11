type ScrewProps = { className: string };

export const Screw = ({ className }: ScrewProps) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 10 10" className={className}>
    <circle cx="5" cy="5" r="4.5" fill="var(--color-surface-raised)" stroke="currentColor" />
    <path d="M2.2 3 7.8 7" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);
