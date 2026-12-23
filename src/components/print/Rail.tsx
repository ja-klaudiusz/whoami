import classNames from "classnames";
import type { ComponentProps } from "react";

type RailProps = Readonly<
  ComponentProps<"div"> & {
    /** The height of the rail and the space at its ends, which differ between the sheets. */
    className: string;
  }
>;

/**
 * The strip above or below a sheet, with a printer's mark at one end and a note or a link at the
 * other.
 */
export function Rail({ className, ...props }: RailProps) {
  return (
    <div
      {...props}
      className={classNames(
        `
          flex items-center justify-between font-mono text-[11px]/[1.4] font-medium tracking-[0.035em] uppercase
          compact:text-[10px]/[1.4]
        `,
        className,
      )}
    />
  );
}
