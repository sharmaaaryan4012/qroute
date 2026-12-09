/**
 * QRoute mark: four qubits linked in a ring form the Q, and the amber tail is
 * a routed link leaving it. Kept in step with src/app/icon.svg.
 */
export function LogoMark({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="48" height="48" rx="2" fill="#e6e8ec" />
      <path d="M14 14H30V30H14Z" fill="none" stroke="#0b0c0e" strokeWidth="2.6" />
      <line x1="30" y1="30" x2="38.5" y2="38.5" stroke="#d9a406" strokeWidth="3.6" />
      <circle cx="14" cy="14" r="3.8" fill="#0b0c0e" />
      <circle cx="30" cy="14" r="3.8" fill="#0b0c0e" />
      <circle cx="14" cy="30" r="3.8" fill="#0b0c0e" />
      <circle cx="30" cy="30" r="3.8" fill="#0b0c0e" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={26} className="shrink-0" />
      <span className="text-[15px] font-semibold tracking-tight text-ink">QRoute</span>
    </span>
  );
}
