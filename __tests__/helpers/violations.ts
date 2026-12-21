import type { Result } from "axe-core";

/** One line for each broken axe rule, with the elements that break it. */
export function describeViolations(violations: readonly Result[]) {
  return violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(" ")).join(", ")}`);
}
