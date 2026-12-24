import classNames from "classnames";
import type { ReactNode } from "react";

/** The two columns of the CV: the period or the label, and what it tells; one when narrow. */
export const cvColumnsClasses = "grid grid-cols-[137px_minmax(0,1fr)] gap-x-3.75 compact-screen:block";

type CvEntryProps = Readonly<{
  period: string;
  /** The name of the place or of the project, which may link to it. */
  title: ReactNode;
  role?: string;
  texts: readonly string[];
  /** The tools, set apart by slashes. */
  tools?: string;
}>;

/** A job, a project or a role, with its period beside it. */
export function CvEntry({ period, title, role, texts, tools }: CvEntryProps) {
  return (
    <div className={classNames(cvColumnsClasses, "break-inside-avoid pt-2.5 pb-2.25 last:pb-0")}>
      <p
        className={classNames(
          "pt-1",
          "font-mono text-[11px]/[1.35] font-semibold tracking-[-0.02em] uppercase",
          "compact-screen:mb-1.75 compact-screen:pt-0",
        )}
      >
        {period}
      </p>
      <div>
        <h3
          className={classNames(
            "flex flex-wrap items-baseline gap-x-2.5 gap-y-1",
            "text-[19px]/[1.1] font-bold tracking-[-0.038em]",
            "compact-screen:block",
          )}
        >
          {title}{" "}
          {role && (
            <span
              className={classNames(
                "text-[12px]/[1.3] font-medium tracking-[-0.01em] text-muted",
                "compact-screen:mt-1 compact-screen:block",
              )}
            >
              {role}
            </span>
          )}
        </h3>
        {texts.map((text) => (
          <p key={text} className="mt-1.25">
            {text}
          </p>
        ))}
        {tools && <p className="mt-1.5 font-mono text-[10px]/[1.45] font-semibold uppercase">{tools}</p>}
      </div>
    </div>
  );
}
