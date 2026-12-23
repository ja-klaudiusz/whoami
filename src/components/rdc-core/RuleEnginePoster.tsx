import classNames from "classnames";

import { rdcCoreStep } from "@/components/rdc-core/rdcCoreScenario";

// The three choices the rule leaves, from the top down, each in an ink of its own.
const choices = [
  { step: "choice-1", className: "fill-cyan" },
  { step: "choice-2", className: "fill-magenta" },
  { step: "choice-3", className: "fill-yellow" },
] as const;

/**
 * An input, the branches it may take, the rule that stands between them, and the three choices the
 * rule leaves.
 */
export function RuleEnginePoster() {
  return (
    <svg aria-hidden="true" viewBox="0 0 420 340" className="h-auto w-full">
      <rect width="420" height="340" className="fill-powder" />
      <path
        {...rdcCoreStep("branches")}
        d="M67 171H210V70H356M210 171H356M210 171V270H356"
        className="fill-none stroke-black"
        strokeWidth="4"
      />
      {choices.map(({ step, className }, index) => (
        <circle
          key={step}
          {...rdcCoreStep(step)}
          cx="340"
          cy={70 + index * 100}
          r="38"
          className={classNames(className, "stroke-light-ink")}
          strokeWidth="3"
        />
      ))}
      <path {...rdcCoreStep("input")} d="M68 115l56 56-56 56-56-56Z" className="fill-black" />
      <path
        {...rdcCoreStep("valid")}
        pathLength="1"
        d="M47 170l16 16 26-31"
        className="fill-none stroke-white"
        strokeWidth="5"
      />
      <rect
        {...rdcCoreStep("rule")}
        x="178"
        y="138"
        width="65"
        height="65"
        className="fill-light-paper stroke-light-ink"
        strokeWidth="3"
      />
    </svg>
  );
}
