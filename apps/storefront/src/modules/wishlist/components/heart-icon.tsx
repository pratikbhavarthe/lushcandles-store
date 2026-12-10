/** Heart outline, filled when `filled`. Decorative: label the control instead. */
export default function HeartIcon({ filled = false, className }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill={filled ? "currentColor" : "none"}>
      <path
        d="M12 20.25s-7.75-4.6-7.75-10.1A4.4 4.4 0 0 1 8.6 5.75c1.45 0 2.65.7 3.4 1.85.75-1.15 1.95-1.85 3.4-1.85a4.4 4.4 0 0 1 4.35 4.4c0 5.5-7.75 10.1-7.75 10.1Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}
