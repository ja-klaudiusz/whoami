import type { Page } from "@playwright/test";

import en from "@/messages/en.json";

import { expect, test } from "./fixtures";
import { openInForcedColors, resolveSystemColor } from "./forcedColors";

// The narrowest phones, both sides of the switch to one column, and a window too low for the full
// sheet.
const windows = [
  { width: 320, height: 740 },
  { width: 360, height: 740 },
  { width: 850, height: 900 },
  { width: 851, height: 900 },
  { width: 901, height: 900 },
  { width: 1024, height: 768 },
  { width: 1200, height: 630 },
  { width: 1440, height: 900 },
];

/** The texts of the profile that leave its frame, with how far they stick out. */
function findOverflow(page: Page) {
  return page.locator("[data-step=ticket]").evaluate((ticket) => {
    const frame = ticket.getBoundingClientRect();
    const texts = document.createTreeWalker(ticket, NodeFilter.SHOW_TEXT);
    const found: string[] = [];

    while (texts.nextNode()) {
      const range = document.createRange();

      range.selectNodeContents(texts.currentNode);
      const { left, right, width } = range.getBoundingClientRect();

      // A space at the end of a line takes no place, and has none to report.
      if (width === 0) continue;
      const overflow = Math.max(frame.left - left, right - frame.right);

      if (overflow > 0) found.push(`${texts.currentNode.textContent}: ${overflow.toFixed(1)}px`);
    }

    return found;
  });
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`shows the whole name in forced colors in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active", colorScheme });
    await page.goto("/");
    await expect(page.locator("[data-assembly]:has(main)")).toHaveAttribute("data-ready", "true");
    await page.evaluate(() => document.fonts.ready);
    const [firstLine, secondLine] = await page.locator("h1 > span").all();
    const clip = (await firstLine.boundingBox())!;

    const both = await page.screenshot({ clip });

    await secondLine.evaluate((line) => (line.style.visibility = "hidden"));
    const alone = await page.screenshot({ clip });

    await firstLine.evaluate((line) => (line.style.visibility = "hidden"));
    const empty = await page.screenshot({ clip });

    expect(alone.equals(empty), "the first line does not show").toBe(false);
    expect(both.equals(alone), "the second line covers the first").toBe(true);
  });
}

test("frames the menu button and the cover actions in the colors of their text in forced colors", async ({ page }) => {
  await openInForcedColors(page, "/");

  const buttonText = await resolveSystemColor(page, "ButtonText");
  const linkText = await resolveSystemColor(page, "LinkText");

  await expect(page.getByRole("button", { name: en.Header.menu })).toHaveCSS("border-top-color", buttonText);

  for (const name of [en.Cover.experience, en.Cover.projects]) {
    await expect(page.getByRole("link", { name })).toHaveCSS("border-top-color", linkText);
  }
});

for (const path of ["/", "/pl/"]) {
  test(`keeps the profile inside its frame on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);

    for (const { width, height } of windows) {
      await page.setViewportSize({ width, height });
      expect(await findOverflow(page), `${width}×${height}`).toEqual([]);
    }
  });
}
