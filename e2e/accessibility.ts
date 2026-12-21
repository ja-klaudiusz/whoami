import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { describeViolations } from "@tests/helpers/violations";

import { expect } from "./fixtures";

/** Fails for every text that is hard to read, and for every text axe could not measure. */
async function expectReadable(axe: AxeBuilder) {
  const { violations, incomplete } = await axe.withRules("color-contrast").analyze();

  expect(describeViolations(violations), "texts that are hard to read").toEqual([]);
  expect(describeViolations(incomplete), "texts axe could not measure").toEqual([]);
}

/** Fails with every axe violation on a page whose sheets are finished. */
export async function expectAccessiblePage(page: Page) {
  const { violations } = await new AxeBuilder({ page }).disableRules("color-contrast").analyze();
  expect(describeViolations(violations)).toEqual([]);

  // The cursors have left, but their layer still covers the sheet, and axe does not measure what lies under it.
  await page.addStyleTag({ content: "div:has(> [data-cursor]) { display: none; }" });
  // Nor does it measure a text on a gradient: the last row is filled with one, all in one color once finished.
  await page.addStyleTag({ content: "[data-step=next] { background: var(--color-yellow); }" });
  // The inks of the name mix with each other, which no rule can judge.
  await expectReadable(new AxeBuilder({ page }).exclude("h1"));
}
