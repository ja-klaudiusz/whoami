import { freelanceStep } from "@/components/freelance/freelanceScenario";

type StorefrontPosterProps = Readonly<{
  /** The year of the first store, in two digits. */
  year: string;
}>;

/** A browser window with a small store: the year, a product, and a button to buy it. */
export function StorefrontPoster({ year }: StorefrontPosterProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 420 340" className="h-auto w-full">
      <rect width="420" height="340" className="fill-cyan" />
      <g transform="rotate(-8 210 170)" className="stroke-ink dark:fill-ink" strokeWidth="3">
        <g {...freelanceStep("browser")}>
          <path d="M62 61H379V300H62Z" />
          <path d="M48 47H365V286H48Z" className="fill-paper" />
          <path d="M48 80H365" />
          {[64, 78, 92].map((x) => (
            <circle key={x} cx={x} cy="64" r="3" />
          ))}
        </g>
        <text {...freelanceStep("year")} x="66" y="254" fontSize="178" className="stroke-none font-display">
          {year}
        </text>
        <path {...freelanceStep("listing")} d="M231 120H338M231 141H308M231 162H324M231 183H288" />
        <g {...freelanceStep("buy")}>
          <rect x="231" y="211" width="106" height="42" className="fill-yellow" />
          <path d="M283 219v26m-13-13h26" className="stroke-on-yellow" />
        </g>
      </g>
      <path
        {...freelanceStep("shop-pointer")}
        d="M305 220l15 88 17-28 33-3z"
        className="stroke-white"
        strokeWidth="4"
      />
    </svg>
  );
}
