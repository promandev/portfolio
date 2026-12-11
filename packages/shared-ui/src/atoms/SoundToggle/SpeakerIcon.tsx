type SpeakerIconProps = { muted: boolean; className: string };

export const SpeakerIcon = ({ muted, className }: SpeakerIconProps) => (
  <svg
    aria-hidden="true"
    focusable="false"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M1.5 6h2.7L8 3v10l-3.8-3H1.5z" />
    {muted ? (
      <path d="m10.5 6 4 4m0-4-4 4" />
    ) : (
      <path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12.6 3.4a6.5 6.5 0 0 1 0 9.2" />
    )}
  </svg>
);
