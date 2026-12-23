import classNames from "classnames";
import type { ReactNode } from "react";

import { AssemblyRoot } from "@/assembly/AssemblyRoot";
import { Cursors } from "@/assembly/Cursors";
import { scenarioCursors, type CursorRole, type Scenario } from "@/assembly/scenario";

// In print the sheet is always finished, whatever the cursors had done, recolored and traced steps
// included.
const assemblyClasses =
  "relative print:**:opacity-100! print:**:[--recolor:1]! print:**:[clip-path:none]! print:**:[stroke-dashoffset:0]!";

type AssemblyProps = Readonly<{
  scenario: Scenario;
  /** The name on a cursor's label. */
  cursorLabel: (role: CursorRole) => string;
  className?: string;
  children: ReactNode;
}>;

/**
 * A sheet that its cursors assemble by the scenario as it comes into view.
 * The elements the scenario works on are marked as its steps.
 */
export function Assembly({ scenario, cursorLabel, className, children }: AssemblyProps) {
  const cursors = scenarioCursors(scenario).map(([role]) => [role, cursorLabel(role)] as const);

  return (
    <AssemblyRoot scenario={scenario} className={classNames(assemblyClasses, className)}>
      {children}
      <Cursors cursors={cursors} />
    </AssemblyRoot>
  );
}
