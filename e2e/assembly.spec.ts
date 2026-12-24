import type { Locator, Page } from "@playwright/test";

import { expect, test } from "./fixtures";

const cover = (page: Page) => page.locator("[data-assembly]:has(main)");
// The first sheet under the cover.
const sheet = (page: Page) => page.locator("[data-assembly]:not(:has(main))").first();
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

// Each sheet sets itself up, also again after a change, in a task of its own, which a stopped clock
// holds back: the clock moves a millisecond at a time until the probe gives what is expected.
async function moveClockUntil<T>(page: Page, probe: () => Promise<T>, expected: T) {
  await expect
    .poll(async () => {
      await page.clock.runFor(1);

      return probe();
    })
    .toBe(expected);
}

const expectCoverSetUp = (page: Page) => moveClockUntil(page, () => cover(page).getAttribute("data-ready"), "true");

// The clock stands still until the test moves it, so a slow machine cannot start the cursors early.
// The reveal in CSS keeps real time: scripts later than its delay find the cover shown, and the
// last check fails.
async function openWithStoppedClock(page: Page, { finished = false } = {}) {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto("/");
  await expectCoverSetUp(page);
  await (finished ? expectCoverFinished(page) : expect(bio(page)).toHaveCSS("clip-path", "inset(100%)"));
}

test("assembles the cover while it is in view", async ({ page }) => {
  // WebKit moves a stopped clock slowly, so this test gets more time.
  test.slow();
  await openWithStoppedClock(page);
  await expect(page.getByRole("link", { name: "My projects" })).toHaveAttribute("inert");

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

  // On a phone the sheet is taller than the window, and the cursors wait for the parts below the
  // fold.
  for (let second = 0; second < 8; second++) {
    await page.clock.runFor(1000);
    await scrollBy(page, 200);
  }

  await expect(sheet(page).locator("[inert]")).toHaveCount(0);
  await expect(visiblePointers(sheet(page))).toHaveCount(0);
  await expectShown(sheet(page).locator("[data-step]"));
});

test("brings the cursors over from the cover once the window shows more of the sheet than of the cover", async ({
  page,
}) => {
  test.slow();
  await openWithStoppedClock(page);
  await page.clock.runFor(3000);
  await expect(visiblePointers(cover(page))).not.toHaveCount(0);
  const height = page.viewportSize()!.height;

  // A peek at the sheet leaves the cursors on the cover.
  await scrollBy(page, Math.max(1, (await sheet(page).boundingBox())!.y - height + 100));
  await page.clock.runFor(100);
  await expect(cover(page).locator("[inert]")).not.toHaveCount(0);
  await expect(visiblePointers(sheet(page))).toHaveCount(0);

  // With the sheet over most of the window and the cover still in view, only the handover can
  // finish the cover.
  await scrollBy(page, (await sheet(page).boundingBox())!.y - height * 0.4);
  await page.clock.runFor(100);

  await expect(cover(page).locator('[data-step="paper"]')).toBeInViewport();
  await expectCoverFinished(page);
  // The design cursor has nothing to do on the sheet before 1.38 s: only the flight shows it this
  // early.
  await expect(sheet(page).locator('[data-cursor="design"] [data-pointer]')).toHaveCSS("opacity", "1");
});

test("gives the cursors to the sheet in view after a reload, though the cover still shows under the header", async ({
  page,
  browserName,
  isMobile,
}) => {
  test.skip(isMobile && browserName === "webkit", "The first sheet hides the whole cover on this screen.");
  // A reload opens the page at the sheet of its address, with the foot of the cover still in view.
  await page.goto("/freelance/");
  await page.reload();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  const coverBox = (await cover(page).boundingBox())!;
  const headerBox = (await page.locator("header").boundingBox())!;

  expect(coverBox.y + coverBox.height).toBeGreaterThan(headerBox.y + headerBox.height);

  // The cover would take seconds to finish on its own.
  await expectCoverFinished(page);
  await expect(visiblePointers(sheet(page))).not.toHaveCount(0);
});

test("shows a sheet finished when a visitor with the keyboard reaches it", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari skips links on Tab unless the visitor turns that on.");
  await openWithStoppedClock(page);
  const link = sheet(page).getByRole("link");

  // Tab finishes the cover, and every press moves on until the link of the sheet below.
  // eslint-disable-next-line playwright/no-conditional-in-test -- toPass would poll in real time
  for (let press = 0; press < 20 && !(await link.evaluate((element) => element === document.activeElement)); press++) {
    await page.keyboard.press("Tab");
  }

  // Focus scrolls the link into view, but the stopped clock holds back the scroll event that tells
  // the sheet.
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

test("shows the finished cover at once in the reading mode chosen in the chapters, also after a reload", async ({
  page,
}) => {
  await openWithStoppedClock(page);
  await page.getByRole("button", { name: "Chapters" }).click();
  const reading = page.getByRole("button", { name: "Reading mode" });

  await expect(reading).toHaveAttribute("aria-pressed", "false");
  await reading.click();

  await expect(reading).toHaveAttribute("aria-pressed", "true");
  await moveClockUntil(page, () => cover(page).locator("[inert]").count(), 0);
  await expectCoverFinished(page);

  await page.reload();
  await expectCoverSetUp(page);

  await expectCoverFinished(page);
});

test("assembles the cover with reduced motion once the visitor turns the reading mode off", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openWithStoppedClock(page, { finished: true });
  await page.getByRole("button", { name: "Chapters" }).click();
  const reading = page.getByRole("button", { name: "Reading mode" });

  await expect(reading).toHaveAttribute("aria-pressed", "true");
  await reading.click();
  await page.reload();

  await expectCoverSetUp(page);
  await expect(bio(page)).toHaveCSS("clip-path", "inset(100%)");
});

test("keeps the sheets hidden in the reading mode until the page stands at the sheet of the address", async ({
  page,
}) => {
  // Without its scripts the page never gets there, so the sheets wait as long as their reveal.
  await page.route("**/_next/static/chunks/**/*.js", (route) => route.abort());
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/worldline/");

  await expect(page.locator("#sheet-worldline article")).toHaveCSS("visibility", "hidden");
  await expect(cover(page).locator("h1")).toHaveCSS("visibility", "hidden");
  // The late reveal shows them all the same.
  await expect(page.locator("#sheet-worldline article")).toBeVisible();
});

test("shows the name of the cover before the scripts only at the address of the cover", async ({ page }) => {
  await page.route("**/_next/static/chunks/**/*.js", (route) => route.abort());
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/worldline/");

  await expect(cover(page).locator("h1")).toHaveCSS("visibility", "hidden");

  await page.goto("/");

  await expect(cover(page).locator("h1")).toHaveCSS("visibility", "visible");
});

test("prints a step in its new color, also while its cursor still recolors it", async ({ page }) => {
  await page.goto("/");
  const chairs = page.locator('#sheet-nowy-styl :is([data-step="variant-1"], [data-step="finish"]) path');
  const readFills = () => chairs.evaluateAll((paths) => paths.map((path) => getComputedStyle(path).fill));
  const finished = await readFills();

  await chairs.evaluateAll((paths) => paths.forEach((path) => path.parentElement!.style.setProperty("--recolor", "0")));
  expect(await readFills()).not.toEqual(finished);
  await page.emulateMedia({ media: "print" });

  expect(await readFills()).toEqual(finished);
});

test("prints a traced path whole, also while its cursor still traces it", async ({ page }) => {
  await page.goto("/");
  const mark = page.locator('#sheet-worldline [data-step="approved"]');
  const readOffset = () => mark.evaluate((path) => getComputedStyle(path).strokeDashoffset);
  const finished = await readOffset();

  await mark.evaluate((path) => path.setAttribute("style", "stroke-dasharray: 1; stroke-dashoffset: 0.6"));
  expect(await readOffset()).not.toBe(finished);
  await page.emulateMedia({ media: "print" });

  expect(await readOffset()).toBe(finished);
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
