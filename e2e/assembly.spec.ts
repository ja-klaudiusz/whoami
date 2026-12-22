import type { Locator, Page } from "@playwright/test";

import { expect, test } from "./fixtures";

const cover = (page: Page) => page.locator("[data-assembly]:has(main)");
const sheet = (page: Page) => page.locator("[data-assembly]:not(:has(main))");
const bio = (page: Page) => page.locator('[data-step="bio"]');
const visiblePointers = (root: Locator) => root.locator("[data-pointer]").filter({ visible: true });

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

// Every step shows in full and no control waits, and the cursors have left the cover.
async function expectCoverFinished(page: Page) {
  await expect(cover(page)).toHaveAttribute("data-ready", "true");
  await expect(cover(page).locator("[inert]")).toHaveCount(0);
  await expect(cover(page).locator("[data-pointer]")).not.toHaveCount(0);
  await expect(visiblePointers(cover(page))).toHaveCount(0);
  await expectShown(cover(page).locator("[data-step]"));
}

// A stopped clock holds back the scroll events of the browser, so the test sends its own.
async function scrollBy(page: Page, distance: number) {
  await page.evaluate((y) => {
    window.scrollBy(0, y);
    window.dispatchEvent(new Event("scroll"));
  }, distance);
}

// The clock stands still until the test moves it, so a slow machine cannot start the cursors early.
// The reveal in CSS keeps real time: scripts later than its delay find the cover shown, and the last check fails.
async function openWithStoppedClock(page: Page) {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto("/");
  await expect(cover(page)).toHaveAttribute("data-ready", "true");
  await expect(bio(page)).toHaveCSS("clip-path", "inset(100%)");
}

test("assembles the cover while it is in view", async ({ page }) => {
  // WebKit moves a stopped clock slowly, so this test gets more time.
  test.slow();
  await openWithStoppedClock(page);
  await expect(page.getByRole("button", { name: "Projects" })).toHaveAttribute("inert");

  await page.clock.runFor(3000);

  await expect(visiblePointers(cover(page))).not.toHaveCount(0);
  await expect(bio(page)).toHaveCSS("clip-path", /^polygon/);

  // The cursors wait for the parts below the fold, so the visitor scrolls on while they work.
  for (let second = 0; second < 10; second++) {
    await page.clock.runFor(1000);
    await scrollBy(page, 200);
  }
  await expectCoverFinished(page);
});

test("assembles a sheet below the cover once the visitor scrolls to it", async ({ page }) => {
  test.slow();
  await openWithStoppedClock(page);
  await expect(sheet(page)).toHaveAttribute("data-ready", "true");
  await expect(sheet(page).locator("[data-step=paper]")).toHaveCSS("opacity", "0");

  await scrollBy(page, (await sheet(page).boundingBox())!.y);
  await page.clock.runFor(3000);

  await expect(visiblePointers(sheet(page))).not.toHaveCount(0);
  await expect(sheet(page).locator("[data-step=body]")).toHaveCSS("clip-path", /^polygon/);

  // On a phone the sheet is taller than the window, and the cursors wait for the parts below the fold.
  for (let second = 0; second < 8; second++) {
    await page.clock.runFor(1000);
    await scrollBy(page, 200);
  }
  await expect(sheet(page).locator("[inert]")).toHaveCount(0);
  await expect(visiblePointers(sheet(page))).toHaveCount(0);
  await expectShown(sheet(page).locator("[data-step]"));
});

test("brings the cursors over from the cover when the visitor scrolls on before they finish", async ({ page }) => {
  test.slow();
  await openWithStoppedClock(page);
  await page.clock.runFor(3000);
  await expect(visiblePointers(cover(page))).not.toHaveCount(0);

  // The top of the sheet comes into view while the cover is still in view, so only the handover can finish the cover.
  const sheetTop = (await sheet(page).boundingBox())!.y;
  await scrollBy(page, Math.max(1, sheetTop - page.viewportSize()!.height + 100));
  await page.clock.runFor(100);

  await expect(cover(page).locator('[data-step="paper"]')).toBeInViewport();
  await expectCoverFinished(page);
  // The design cursor has nothing to do on the sheet before 1.38 s: only the flight shows it this early.
  await expect(sheet(page).locator('[data-cursor="design"] [data-pointer]')).toHaveCSS("opacity", "1");
});

test("gives the cursors to the sheet in view after a reload, though the cover still shows under the header", async ({
  page,
  browserName,
}) => {
  test.skip(browserName === "webkit", "WebKit here does not keep the scroll position on reload.");
  await page.goto("/");
  const coverBox = (await cover(page).boundingBox())!;
  const headerBox = (await page.locator("header").boundingBox())!;
  await page.evaluate((y) => window.scrollTo(0, y), coverBox.y + coverBox.height - headerBox.height - 4);
  await page.reload();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  // The cover would take seconds to finish on its own.
  await expectCoverFinished(page);
  await expect(visiblePointers(sheet(page))).not.toHaveCount(0);
});

test("shows a sheet finished when a visitor with the keyboard reaches it", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari skips links on Tab unless the visitor turns that on.");
  await openWithStoppedClock(page);
  const link = sheet(page).getByRole("link");
  // Tab finishes the cover, and every press moves on until the link of the sheet below.
  for (let press = 0; press < 20 && !(await link.evaluate((element) => element === document.activeElement)); press++) {
    await page.keyboard.press("Tab");
  }
  // Focus scrolls the link into view, but the stopped clock holds back the scroll event that tells the sheet.
  await scrollBy(page, 0);
  await page.clock.runFor(100);

  await expect(link).toBeFocused();
  await expect(sheet(page).locator("[inert]")).toHaveCount(0);
  await expectShown(sheet(page).locator("[data-step]"));
});

test("shows the finished cover at once with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expectCoverFinished(page);
});

test("finishes the cover when the visitor starts using the keyboard", async ({ page }) => {
  await openWithStoppedClock(page);
  await page.keyboard.press("Tab");

  await expectCoverFinished(page);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("shows the whole cover at once", async ({ page }) => {
    await page.goto("/");

    await expectShown(page.locator("[data-step]"));
    await expect(visiblePointers(page.locator("body"))).toHaveCount(0);
  });
});
