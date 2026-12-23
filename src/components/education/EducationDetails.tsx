import classNames from "classnames";

import { educationStep } from "@/components/education/educationScenario";
import { EducationTable, type EducationTableProps } from "@/components/education/EducationTable";

type EducationDetailsProps = Readonly<{
  /** The name of the panel. */
  label: string;
  tables: readonly EducationTableProps[];
}>;

/** The degrees and the training, in a panel that opens. In print the tables show on their own. */
export function EducationDetails({ label, tables }: EducationDetailsProps) {
  const content = (
    <div className="grid grid-cols-[1.04fr_1fr] items-start gap-x-[6%] gap-y-7 pt-7 print:pt-3 compact:grid-cols-none">
      {tables.map((table) => (
        <EducationTable key={table.label} {...table} />
      ))}
    </div>
  );

  return (
    <>
      <details className="group/details col-span-full mt-[3cqw] min-w-0 print:hidden compact:mt-6">
        <summary
          {...educationStep("tools")}
          className={classNames(
            "group/summary flex items-center justify-between gap-3",
            "cursor-pointer list-none",
            "min-h-14 border-y border-ink py-2",
            "font-mono font-medium tracking-wide uppercase",
            "text-fluid [--fluid-text:clamp(13px,1.25cqw,16px)]",
            "[&::-webkit-details-marker]:hidden",
          )}
        >
          <span {...educationStep("details-label")}>{label}</span>
          <span
            {...educationStep("plus-box")}
            aria-hidden="true"
            className={classNames(
              "grid shrink-0 place-items-center",
              "size-9",
              "bg-lavender text-light-ink",
              "group-pointed/summary:bg-yellow",
            )}
          >
            {/* Each line of the plus is drawn on its own; the one down turns away as the panel opens. */}
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <g {...educationStep("plus-across")}>
                <path d="M2 10 18 10" pathLength="1" />
              </g>
              <g
                {...educationStep("plus-down")}
                className="origin-center group-open/details:rotate-90 motion-safe:transition-transform"
              >
                <path d="M10 2 10 18" pathLength="1" />
              </g>
            </svg>
          </span>
        </summary>
        <div className="motion-safe:animate-unfold">{content}</div>
      </details>
      <div className="col-span-full hidden print:block">{content}</div>
    </>
  );
}
