import type { Locator, Page } from "@playwright/test";

import { expect, test } from "./fixtures";

const sheet = (page: Page) => page.locator("[data-assembly]");
const bio = (page: Page) => page.locator('[data-step="bio"]');
const visiblePointers = (page: Page) => page.locator("[data-pointer]").filter({ visible: true });

// Read once, without waiting: a step that is still hidden would only show after a delay.
async function expectShown(steps: Locator) {
  const styles = await steps.evaluateAll((elements) =>
    elements.map((element) => {
      const { clipPath, opacity, visibility } = getComputedStyle(element);
      return { step: element.getAttribute("data-step"), clipPath, opacity, visibility };
    }),
  );

  expect(styles).not.toEqual([]);
  expect(styles).toEqual(styles.map(({ step }) => ({ step, clipPath: "none", opacity: "1", visibility: "visible" })));
}

// Every step shows in full and no control waits, and the cursors have left the sheet.
async function expectFinished(page: Page) {
  await expect(sheet(page)).toHaveAttribute("data-ready", "true");
  await expect(sheet(page).locator("[inert]")).toHaveCount(0);
  await expect(page.locator("[data-pointer]")).not.toHaveCount(0);
  await expect(visiblePointers(page)).toHaveCount(0);
  await expectShown(sheet(page).locator("[data-step]"));
}

// The clock stands still until the test moves it, so a slow machine cannot start the cursors early.
// The reveal in CSS keeps real time: scripts later than its delay find the sheet shown, and the last check fails.
async function openWithStoppedClock(page: Page) {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto("/");
  await expect(sheet(page)).toHaveAttribute("data-ready", "true");
  await expect(bio(page)).toHaveCSS("clip-path", "inset(100%)");
}

test("assembles the cover while it is in view", async ({ page }) => {
  // WebKit moves a stopped clock slowly, so this test gets more time.
  test.slow();
  await openWithStoppedClock(page);
  await expect(page.getByRole("button", { name: "Projects" })).toHaveAttribute("inert");

  await page.clock.runFor(3000);

  await expect(visiblePointers(page)).not.toHaveCount(0);
  await expect(bio(page)).toHaveCSS("clip-path", /^polygon/);

  // The cursors wait for the parts below the fold, so the visitor scrolls on while they work.
  for (let second = 0; second < 10; second++) {
    await page.clock.runFor(1000);
    await page.evaluate(() => window.scrollBy(0, 200));
  }
  await expectFinished(page);
});

test("shows the finished cover at once with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expectFinished(page);
});

test("finishes the cover when the visitor starts using the keyboard", async ({ page }) => {
  await openWithStoppedClock(page);
  await page.keyboard.press("Tab");

  await expectFinished(page);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("shows the whole cover at once", async ({ page }) => {
    await page.goto("/");

    await expectShown(page.locator("[data-step]"));
    await expect(visiblePointers(page)).toHaveCount(0);
  });
});
