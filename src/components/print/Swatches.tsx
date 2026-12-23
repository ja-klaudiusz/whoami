import classNames from "classnames";

import type { StepMarker } from "@/assembly";

const inkClasses = ["bg-cyan", "bg-magenta", "bg-yellow", "bg-ink"];

type SwatchesProps = Readonly<{
  withKey?: boolean;
  /** Marks each ink, counted from 1, as a step of its own. */
  inkStep?: (ink: number) => StepMarker;
}>;

export function Swatches({ withKey = true, inkStep }: SwatchesProps) {
  return (
    <span className="flex" aria-hidden="true">
      {inkClasses.map((ink, index) => (
        <i
          key={ink}
          {...inkStep?.(index + 1)}
          className={classNames("size-3 compact:size-2.75", ink, { "last:hidden": !withKey })}
        />
      ))}
    </span>
  );
}
