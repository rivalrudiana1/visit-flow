export function BrandMark() {
  return (
    <span
      aria-hidden
      className="flex size-7 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-white"
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        className="size-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4.5 14.5 8 11l2.5 2.5L15.5 6" />
        <circle cx="4.5" cy="14.5" r="1.4" fill="currentColor" stroke="none" />
        <circle cx="15.5" cy="6" r="1.4" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}

export function Brand() {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <BrandMark />
      <span className="truncate text-sm font-semibold tracking-tight text-zinc-900">
        Visit Flow
      </span>
    </span>
  );
}

export function Spinner({ className = "size-3.5" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    />
  );
}
