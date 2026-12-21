type RegisterMarkProps = Readonly<{
  className?: string;
}>;

export function RegisterMark({ className }: RegisterMarkProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="16" cy="16" r="9" />
        <path d="M1 16h30M16 1v30" />
      </g>
      {/* Filled with plain black on light paper, which would not show on dark paper. */}
      <path className="dark:fill-current" d="M16 7a9 9 0 0 1 9 9h-9ZM16 25a9 9 0 0 1-9-9h9Z" />
    </svg>
  );
}
