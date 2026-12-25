"use client";

import classNames from "classnames";
import { useCallback, useRef, useState } from "react";

import { turnEvent, type StepMarker } from "@/assembly";
import { chairPanels } from "@/components/tridid/chairModel";

/**
 * The chair rests at this angle, and a turn of the sheet's cursor brings it there from
 * `startAngle`.
 */
const restAngle = 28;
const startAngle = -55;

type TurningChairProps = Readonly<{
  /** Marks the chair as the step a cursor prints and turns. */
  step: StepMarker;
  /** Marks the slider that turns the chair as the step a cursor draws. */
  sliderStep: StepMarker;
  /** The name of the slider. */
  label: string;
}>;

/**
 * A chair in 3D, which turns as a cursor turns it, and with the slider under it as the visitor
 * does. Once the visitor turns it, the cursor no longer does. Without the cursors it rests at its
 * angle.
 */
export function TurningChair({ step, sliderStep, label }: TurningChairProps) {
  const [angle, setAngle] = useState(restAngle);
  const isTurnedByVisitor = useRef(false);
  // React calls the cleanup that the ref returns once the chair leaves the page:
  // https://react.dev/reference/react-dom/components/common#ref-callback
  const followCursor = useCallback((chair: SVGGElement) => {
    const turn = (event: Event) => {
      if (isTurnedByVisitor.current) return;
      const amount = (event as CustomEvent<number>).detail;

      setAngle(startAngle + amount * (restAngle - startAngle));
    };

    chair.addEventListener(turnEvent, turn);

    return () => chair.removeEventListener(turnEvent, turn);
  }, []);

  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 420 340" className="h-auto w-full">
        <rect width="420" height="340" className="fill-linen" />
        <g ref={followCursor} {...step}>
          {/* Paper takes the shadow darker than a screen shows it, so it prints at half the strength. */}
          <ellipse cx="211" cy="293" rx="119" ry="23" className="fill-card opacity-12 print:opacity-6" />
          {chairPanels(angle).map(({ points, color }, index) => (
            <polygon key={index} points={points} fill={color} stroke={color} strokeWidth=".55" />
          ))}
        </g>
      </svg>
      <label
        {...sliderStep}
        className={classNames(
          "flex items-center gap-3.5",
          "min-h-14 border border-ink px-3 py-1.25",
          "font-mono text-xs/[1.4] font-medium tracking-[0.035em] uppercase",
          "max-[385px]:flex-wrap max-[385px]:gap-1.5",
          "compact:px-2 compact:py-1 compact:text-[11px]",
        )}
      >
        {label}
        <input
          type="range"
          min={-180}
          max={180}
          value={Math.round(angle)}
          onChange={(event) => {
            isTurnedByVisitor.current = true;
            setAngle(Number(event.target.value));
          }}
          className="m-0 h-10.5 min-w-0 flex-1 max-[385px]:min-w-13.75"
        />
        <span className="w-[5ch] text-right">{Math.round(angle)}°</span>
      </label>
    </>
  );
}
