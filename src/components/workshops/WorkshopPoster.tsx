import classNames from "classnames";

import { workshopsStep } from "@/components/workshops/workshopsScenario";

/**
 * The pieces of a tag, `</>`, each a line drawn six times side by side, as with a pen of six nibs,
 * from where its pen touches down. Each is drawn by the cursor of its own color.
 */
const pieces = [
  { step: "open", line: "M163 146 76 220 163 294", shift: 10, ink: "stroke-cyan" },
  { step: "close", line: "M377 294 464 220 377 146", shift: -10, ink: "stroke-magenta" },
  { step: "slash", line: "M215 324 275 116", shift: 11, ink: "stroke-yellow" },
] as const;

/** The pen has six nibs, so each piece is six copies of its line. */
const nibs = 6;

/**
 * The marks of a layout grid: the corners of the page and the crosses at the middle of its edges.
 */
const marks =
  "M32 54V32H54M486 32H508V54M508 386V408H486M54 408H32V386M262 32H278M270 24V40M262 408H278M270 400V416M24 220H40M32 212V228M500 220H516M508 212V228";

/** Where a line starts, from the `M` of its path. */
const startOf = (line: string) => line.slice(1).split(" ").slice(0, 2).map(Number);

/**
 * Three pieces of code, put together on a layout grid, as a team puts together its work. The grid
 * and the rings are faint through the opacity of their strokes, not their own, which print sets to
 * full on every part of a sheet.
 */
export function WorkshopPoster() {
  return (
    <svg aria-hidden="true" viewBox="0 0 540 440" className="h-auto w-full">
      <rect width="540" height="440" className="fill-night" />
      <g className="fill-none stroke-light-paper">
        <path
          data-guides
          strokeOpacity="0.16"
          strokeDasharray="3 5"
          d="M32 116H508M32 220H508M32 324H508M76 32V408M270 32V408M464 32V408"
        />
        <path strokeWidth="1.5" strokeOpacity="0.8" d={marks} />
      </g>
      {pieces.map(({ step, line, shift, ink }) => {
        const [x, y] = startOf(line);

        return (
          <g key={step} className={classNames("fill-none", ink)}>
            <g {...workshopsStep(step)} strokeWidth="5">
              {Array.from({ length: nibs }, (_, copy) => (
                <path key={copy} d={line} pathLength="1" transform={`translate(${copy * shift} 0)`} />
              ))}
            </g>
            <circle
              data-touch={step}
              cx={x}
              cy={y}
              r="28"
              strokeOpacity="0"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              className="origin-center transform-fill"
            />
          </g>
        );
      })}
    </svg>
  );
}
