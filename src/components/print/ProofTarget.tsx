import classNames from "classnames";
import type { ComponentProps } from "react";

// Three ink plates, each a set of concentric rings, slightly out of register.
const plates = [
  { name: "cyan", stroke: "stroke-proof-cyan", x: 153, y: 93 },
  { name: "magenta", stroke: "stroke-proof-magenta", x: 207, y: 93 },
  { name: "yellow", stroke: "stroke-proof-yellow", x: 180, y: 140 },
];

const rings = Array.from({ length: 19 }, (_, index) => ({
  radius: 70 - index * 3.54,
  strokeWidth: 2.25 - index * 0.048,
}));

// The plates blend only with each other and the paper drawn behind them. Blending with the page
// itself would make the browser draw all text on the page without subpixel smoothing, so callers
// set neither a background nor isolation.
const blendClasses = "isolate bg-paper";

type ProofTargetProps = Readonly<ComponentProps<"svg">>;

/**
 * A printer's target: a frame of corner marks, dashed axes and a circle about its middle, at
 * (180, 109), around the inks it proofs. Its children take the place of the rings and their cross.
 */
export function ProofTarget({ className, children, ...props }: ProofTargetProps) {
  return (
    <svg viewBox="0 0 360 218" aria-hidden="true" className={classNames(blendClasses, className)} {...props}>
      <g stroke="currentColor" strokeWidth=".75" fill="none">
        <path d="M4 23V5H22M338 5h18v18M356 195v18h-18M22 213H4v-18" />
        <path d="M4 109H356M180 5V213" strokeDasharray="2 4" />
        <circle cx="180" cy="109" r="98" />
      </g>
      {children ?? (
        <>
          {plates.map(({ name, stroke, x, y }) => (
            <g
              key={name}
              data-plate={name}
              className={classNames("mix-blend-multiply dark:mix-blend-screen", stroke)}
              transform={`translate(${x} ${y})`}
            >
              {rings.map(({ radius, strokeWidth }) => (
                <circle key={radius} cx="0" cy="0" r={radius} strokeWidth={strokeWidth} fill="none" />
              ))}
            </g>
          ))}
          <path d="M168 109h24M180 97v24" stroke="currentColor" strokeWidth="1.4" />
        </>
      )}
      <path d="M4 104v10M356 104v10M175 5h10M175 213h10" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
