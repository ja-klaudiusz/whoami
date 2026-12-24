import classNames from "classnames";

import { coverStep } from "@/components/cover/coverScenario";

// Each line is printed in three offset ink plates, which mix to black on light paper and to white
// on dark paper. The transparent text keeps the line's layout and selection. In forced colors it is
// the visible one, and opts out of the background the browser would paint behind it, which covers
// the line above.
const plateClasses = [
  "-translate-x-(--offset) translate-y-[calc(var(--offset)*0.45)] text-cyan",
  "translate-x-(--offset) translate-y-[calc(-0.35*var(--offset))] text-magenta",
  "translate-x-[calc(var(--offset)*0.3)] translate-y-(--offset) text-yellow",
];

type CoverNameProps = Readonly<{
  name: string;
}>;

export function CoverName({ name }: CoverNameProps) {
  return (
    <h1
      {...coverStep("name")}
      id="name"
      tabIndex={-1}
      aria-label={name}
      className={classNames(
        "isolate",
        "mt-[2.6cqw] mb-[2.45cqw]",
        "font-display text-[12cqw]/[0.9] tracking-normal uppercase",
        "[--offset:0.016em]",
        "compact:mt-[6.2cqw] compact:mb-[5.2cqw] compact:text-[20.9cqw]/[0.91] compact:[--offset:0.014em]",
        "compact-short:my-[4cqw]",
      )}
    >
      {name.split(" ").map((line) => (
        <span
          key={line}
          className={classNames(
            "relative block origin-left",
            "w-max",
            "whitespace-nowrap",
            "text-transparent forced-color-adjust-none",
            "forced-colors:text-[CanvasText]",
          )}
        >
          {line}
          {plateClasses.map((plate) => (
            <b
              key={plate}
              aria-hidden="true"
              className={classNames(
                "pointer-events-none absolute inset-0",
                "[font:inherit]",
                "mix-blend-multiply",
                "dark:mix-blend-screen",
                "forced-colors:hidden",
                plate,
              )}
            >
              {line}
            </b>
          ))}
        </span>
      ))}
    </h1>
  );
}
