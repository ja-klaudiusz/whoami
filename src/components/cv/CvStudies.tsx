import classNames from "classnames";

import type { EducationRow } from "@/components/education/EducationTable";

type CvStudiesProps = Readonly<{
  label: string;
  /** Each with the specialisation of the studies, if it is named. */
  rows: readonly (EducationRow & { focus?: string })[];
  /** Leaves the periods a narrower column, for periods of a single year. */
  isDense?: boolean;
}>;

/** The degrees or the training: when, what, and where, if anywhere. */
export function CvStudies({ label, rows, isDense = false }: CvStudiesProps) {
  return (
    <section>
      <h3 className="border-b border-ink pb-1.75 font-mono text-[11px]/[1.35] font-bold uppercase">{label}</h3>
      <ul className="divide-y divide-divider">
        {rows.map(({ period, title, school, focus }) => (
          <li
            key={title}
            className={classNames("grid gap-1.5 py-1.5 text-[12px]/[1.29]", {
              "grid-cols-[40px_1fr]": isDense,
              "grid-cols-[78px_1fr]": !isDense,
            })}
          >
            <span className="font-mono text-[10px]/[1.4] font-medium tracking-[-0.03em] whitespace-nowrap uppercase">
              {period}
            </span>
            <span>
              <strong className="font-semibold">{title}</strong>
              {school && <small className="mt-0.5 block text-[11px] text-muted">{school}</small>}
              {focus && <small className="mt-0.5 block text-[11px] text-muted">{focus}</small>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
