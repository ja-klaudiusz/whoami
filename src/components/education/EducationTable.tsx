/** One line of a table: when, what, and where, if anywhere. */
export type EducationRow = Readonly<{ period: string; title: string; school: string }>;

export type EducationTableProps = Readonly<{
  label: string;
  rows: readonly EducationRow[];
  /** Sets the school on the line of the title, for a longer table of shorter lines. */
  isDense?: boolean;
}>;

/** A table of degrees or of training, with how many lines it has, each line named by its title. */
export function EducationTable({ label, rows, isDense = false }: EducationTableProps) {
  return (
    <table
      className="
        w-full table-fixed border-collapse text-left text-fluid leading-snug [--fluid-text:clamp(15px,1.4cqw,18px)]
      "
    >
      <caption className="border-b border-ink pb-2.5 text-left font-mono text-sm font-semibold tracking-wide uppercase">
        {label}
        <span aria-hidden="true" className="float-right font-normal tabular-nums">
          {String(rows.length).padStart(2, "0")}
        </span>
      </caption>
      <tbody>
        {rows.map(({ period, title, school }) => (
          <tr key={title} className="border-b border-ink/25">
            <td
              className={`align-top font-mono text-fluid uppercase [--fluid-text:clamp(12px,1.14cqw,15px)] ${
                isDense ? `w-[4.1em] py-3` : `w-[7.9em] py-4 compact:w-[7.6em]`
              }`}
            >
              {period}
            </td>
            <th scope="row" className={`text-left font-medium ${isDense ? "py-2.5" : "py-3.5"}`}>
              {title}
              {school && (
                <span className={`text-[.86em] font-normal text-ink/75 ${isDense ? "" : "mt-1 block"}`}>
                  {isDense && " · "}
                  {school}
                </span>
              )}
            </th>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
