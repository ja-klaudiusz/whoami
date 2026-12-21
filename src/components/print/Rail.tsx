import type { ReactNode } from "react";

type RailProps = Readonly<{
  /** The height of the rail and the space at its ends, which differ between the sheets. */
  className: string;
  children: ReactNode;
}>;

/** The strip above or below a sheet, with a printer's mark at one end and a note or a link at the other. */
export function Rail({ className, children }: RailProps) {
  return (
    <div
      className={`flex items-center justify-between font-mono text-[11px]/[1.4] font-medium tracking-[0.035em] uppercase compact:text-[10px]/[1.4] ${className}`}
    >
      {children}
    </div>
  );
}
