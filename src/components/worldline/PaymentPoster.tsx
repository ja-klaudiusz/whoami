import { worldlineStep } from "@/components/worldline/worldlineScenario";

/**
 * A payment card with its chip, its details and the sign of a contactless payment, and the badge
 * that approves it.
 */
export function PaymentPoster() {
  return (
    <svg aria-hidden="true" viewBox="0 0 420 340" className="h-auto w-full">
      <rect width="420" height="340" className="fill-yellow" />
      <g transform="rotate(-13 210 170)">
        <g {...worldlineStep("card")}>
          <rect x="52" y="81" width="313" height="194" rx="19" className="fill-magenta" />
          <rect x="61" y="70" width="313" height="194" rx="19" className="fill-card" />
        </g>
        <g {...worldlineStep("chip")}>
          <rect x="89" y="97" width="49" height="36" rx="7" className="fill-yellow" />
          <path d="M89 115h50m-25-18v36" className="stroke-light-ink" />
        </g>
        <g {...worldlineStep("details")} className="fill-none stroke-white" strokeWidth="4">
          {[0, 1, 2, 3].map((line) => (
            <path key={line} d={`M90 ${180 + line * 10}h${80 + line * 11}`} />
          ))}
        </g>
        <g {...worldlineStep("signal")} className="fill-none stroke-white" strokeWidth="4">
          {[0, 1, 2, 3].map((wave) => (
            <path
              key={wave}
              d={`M${300 + wave * 10} ${115 - wave * 5}q${8 + wave * 4} ${10 + wave * 5} 0 ${20 + wave * 10}`}
            />
          ))}
        </g>
      </g>
      <circle {...worldlineStep("badge")} cx="304" cy="236" r="62" className="fill-cyan stroke-black" strokeWidth="3" />
      <path
        {...worldlineStep("approved")}
        pathLength="1"
        d="M273 237l22 21 40-48"
        className="fill-none stroke-light-ink"
        strokeWidth="12"
      />
    </svg>
  );
}
