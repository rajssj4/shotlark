import Link from "next/link";

export function Brand({
  compact = false,
  light = false,
}: {
  compact?: boolean;
  light?: boolean;
}) {
  return (
    <Link
      href="/"
      className={`brand ${light ? "brand-light" : ""}`}
      aria-label="Shotlark home"
    >
      <svg
        viewBox="0 0 32 32"
        width="31"
        height="31"
        fill="none"
        aria-hidden="true"
      >
        <path d="M4 5h11v6H10v11h11v-5h6v11H4V5Z" fill="currentColor" />
        <path d="m16 4 13 1-1 13-5-6-10 9-4-4 10-9-3-4Z" fill="currentColor" />
      </svg>
      {!compact && (
        <span>
          shotlark<span className="brand-period">.</span>
        </span>
      )}
    </Link>
  );
}
