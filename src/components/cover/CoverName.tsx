import classNames from "classnames";
import type { CSSProperties } from "react";

import { coverStep, nameTransformFrom } from "@/components/cover/coverScenario";

// The name is printed in three offset ink plates over the whole name, which mix to black on light
// paper and to white on dark paper, in the order the design cursor overprints them. The classes of
// each plate are at the same place in `plateClasses`, an array, so that ESLint checks them.
const plateSteps = ["name-cyan", "name-magenta", "name-yellow"] as const;

const plateClasses = [
  "-translate-x-(--offset) translate-y-[calc(var(--offset)*0.45)] text-cyan",
  "translate-x-(--offset) translate-y-[calc(-0.35*var(--offset))] text-magenta",
  "translate-x-[calc(var(--offset)*0.3)] translate-y-(--offset) text-yellow",
];

// Each line widens by the name's `--stretch`, set by its cursors.
const lineClasses = "block w-max origin-left scale-x-(--stretch) whitespace-nowrap";

type CoverNameProps = Readonly<{
  name: string;
}>;

// Where its cursor starts the name from, as long as the name waits for it.
const [fromScale, fromTurn] = nameTransformFrom;

// React's style type has no custom properties, so they are typed here rather than cast.
const startStyle: CSSProperties & Record<`--${string}`, number | string> = {
  "--from-scale": fromScale,
  "--from-turn": `${fromTurn}deg`,
};

export function CoverName({ name }: CoverNameProps) {
  const lines = name.split(" ");

  return (
    <h1
      {...coverStep("name")}
      id="name"
      tabIndex={-1}
      aria-label={name}
      style={startStyle}
      className={classNames(
        "relative isolate",
        "mt-[2.6cqw] mb-[2.45cqw]",
        "font-display text-[12cqw]/[0.9] tracking-normal uppercase",
        "[--offset:0.016em] [--stretch:1]",
        "compact:mt-[6.2cqw] compact:mb-[5.2cqw] compact:text-[20.9cqw]/[0.91] compact:[--offset:0.014em]",
        "compact-short:my-[4cqw]",
        // The key plate: the name in one ink, under the plates, which shows only while the
        // cursors build them. In print the name is finished, in its place.
        "[--key:0%] print:scale-none! print:rotate-none! print:[--key:0%]!",
        // Waiting for its cursors, the name shows already, in the key plate alone, small and
        // tilted, so the largest text of the cover comes with the first paint:
        // https://web.dev/articles/lcp
        "awaiting-cursors:visible awaiting-cursors:animate-place awaiting-cursors:[--key:100%]",
        "awaiting-cursors:scale-(--from-scale) awaiting-cursors:rotate-(--from-turn)",
      )}
    >
      {/* The lines keep the name's layout and selection, and are the key plate, transparent once it
          goes. In forced colors they are the visible ones, and opt out of the background the
          browser would paint behind them, which covers the line above. */}
      {lines.map((line) => (
        <span
          key={line}
          className={classNames(
            lineClasses,
            "text-ink/(--key) forced-color-adjust-none",
            "forced-colors:text-[CanvasText]",
          )}
        >
          {line}
        </span>
      ))}
      {plateSteps.map((step, index) => (
        <b
          key={step}
          {...coverStep(step)}
          aria-hidden="true"
          className={classNames(
            "pointer-events-none absolute inset-0",
            "[font:inherit]",
            "mix-blend-multiply",
            "dark:mix-blend-screen",
            "forced-colors:hidden",
            "awaiting-cursors:invisible awaiting-cursors:animate-reveal",
            plateClasses[index],
          )}
        >
          {lines.map((line) => (
            <span key={line} className={lineClasses}>
              {line}
            </span>
          ))}
        </b>
      ))}
    </h1>
  );
}
