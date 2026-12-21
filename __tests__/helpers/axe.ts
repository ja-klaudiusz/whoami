import axe from "axe-core";
import { expect } from "vitest";

// Rules about a whole page, such as landmarks around every part or a heading on the page, belong to the
// end-to-end tests, which check full pages. A component alone would fail them for no reason.
const pageRules = ["region", "landmark-one-main", "page-has-heading-one"];

// jsdom paints nothing, so color contrast is measured in a real browser, by the end-to-end tests and Lighthouse.
const browserRules = ["color-contrast"];

/** Fails with every axe violation in the element, named by rule and by the elements that break it. */
export async function expectAccessible(element: Element) {
  const { violations } = await axe.run(element, {
    rules: Object.fromEntries([...pageRules, ...browserRules].map((rule) => [rule, { enabled: false }])),
  });

  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual(
    [],
  );
}
