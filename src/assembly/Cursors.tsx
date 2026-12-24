import classNames from "classnames";

import type { CursorRole } from "@/assembly/scenario";

const cursorColorClasses: Record<CursorRole, string> = {
  frontend: "[--cursor:var(--color-cursor-frontend)]",
  design: "[--cursor:var(--color-cursor-design)]",
  architecture: "[--cursor:var(--color-cursor-architecture)]",
  ai: "[--cursor:var(--color-cursor-ai)]",
  qa: "[--cursor:var(--color-cursor-qa)]",
};

const cornerClasses = [
  "top-0 left-0 -translate-1/2",
  "top-0 right-0 translate-x-1/2 -translate-y-1/2",
  "right-0 bottom-0 translate-1/2",
  "bottom-0 left-0 -translate-x-1/2 translate-y-1/2",
];

// The handles in the middle of the sides, which only a frame that transforms its step shows.
const sideClasses = [
  "top-0 left-1/2 -translate-1/2",
  "top-1/2 right-0 translate-x-1/2 -translate-y-1/2",
  "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2",
  "top-1/2 left-0 -translate-1/2",
];

const handleClasses = "absolute size-1.5 border bg-white";

// The labels are decorative and fade with their cursors, so their text is generated content rather
// than page text.
const labelClasses =
  "absolute bg-(--cursor) font-mono font-semibold whitespace-nowrap text-cursor-label after:content-[attr(data-label)]";

type CursorsProps = Readonly<{
  /** The cursors in the order they are cast, each with the name its label shows. */
  cursors: readonly (readonly [CursorRole, string])[];
}>;

/** The cursors that assemble a sheet. The scene places and shows them. */
export function Cursors({ cursors }: CursorsProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 print:hidden">
      {cursors.map(([role, label]) => (
        <div key={role} data-cursor={role} className={classNames("text-(--cursor)", cursorColorClasses[role])}>
          <div data-frame="" className="group/frame absolute top-0 left-0 hidden border-[1.5px]">
            {cornerClasses.map((position) => (
              <i key={position} className={classNames(handleClasses, position)} />
            ))}
            {sideClasses.map((position) => (
              <i
                key={position}
                data-side=""
                className={classNames(handleClasses, "hidden group-data-sides/frame:block", position)}
              />
            ))}
            <b
              data-size=""
              className={classNames(
                labelClasses,
                "-bottom-6.25 left-1/2 -translate-x-1/2 px-1.25 py-0.75 text-[10px]/[1.05]",
              )}
            />
          </div>
          <div
            data-pointer=""
            className={classNames(
              "group absolute top-0 left-0 z-3 hidden",
              "drop-shadow-[0_3px_4px_var(--color-cursor-shadow)]",
              "data-typing:after:absolute data-typing:after:top-0 data-typing:after:-left-px",
              "data-typing:after:h-(--height) data-typing:after:w-0.5 data-typing:after:bg-current",
            )}
          >
            <svg
              width="18"
              height="21"
              viewBox="0 0 18 21"
              className="group-data-typing:invisible compact:h-4.25 compact:w-3.75"
            >
              <path d="M1 1 16 13 9.5 13.5 5 19Z" className="fill-current stroke-white" strokeWidth="1.5" />
            </svg>
            <strong
              data-label={label}
              className={classNames(
                labelClasses,
                "top-4.25 left-3.5",
                "rounded-[5px] px-2 py-1.25",
                "text-[12px]/[1.05]",
                "group-data-above:top-auto group-data-above:bottom-4.75",
                "group-data-below:top-[calc(var(--height)+2px)]",
                "group-data-flip:right-4 group-data-flip:left-auto",
                "compact:px-1.75 compact:py-1 compact:text-[10px]/[1.05]",
                "narrow:text-[10px]/[1.05]",
              )}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
