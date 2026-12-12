type CornerProps = { className: string };

// A bright mark along one bevel of the plate and a little way down each edge, like the corners of an
// instrument bezel. Drawn for the top left corner; the others are mirrored.
export const Corner = ({ className }: CornerProps) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 26 26" className={className}>
    <path d="M1 26V13.8L13.8 1H26" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
