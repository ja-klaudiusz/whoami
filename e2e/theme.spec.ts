import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { expectReadable, hideCursors } from "./accessibility";
import { expect, test } from "./fixtures";

/** The background of the page as a hex color, the way the theme writes it. */
function readDesk(page: Page) {
  return page.evaluate(() => {
    const channels = getComputedStyle(document.body).backgroundColor.match(/\d+/g)!;
    return `#${channels.map((channel) => Number(channel).toString(16).padStart(2, "0")).join("")}`;
  });
}

/** The color the browser is asked to paint its bars in: the first one whose condition holds. */
function readBrowserColor(page: Page) {
  return page.evaluate(
    () =>
      [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].find(
        ({ media }) => window.matchMedia(media).matches,
      )?.content,
  );
}

/** How the inks of the name and of the proof target mix, each way once. */
function readInkMixing(page: Page) {
  return page
    .locator("h1 b, [data-plate]")
    .evaluateAll((plates) => [...new Set(plates.map((plate) => getComputedStyle(plate).mixBlendMode))]);
}

for (const path of ["/", "/pl/"]) {
  test(`follows the theme of the system on ${path}, also when it changes during the visit`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(path);
    const light = await readDesk(page);
    expect(await readBrowserColor(page)).toBe(light);

    await page.emulateMedia({ colorScheme: "dark" });
    const dark = await readDesk(page);

    expect(dark).not.toBe(light);
    expect(await readBrowserColor(page)).toBe(dark);
  });
}

test("mixes the inks to black on light paper and to white on dark paper", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await readInkMixing(page)).toEqual(["multiply"]);

  await page.emulateMedia({ colorScheme: "dark" });
  expect(await readInkMixing(page)).toEqual(["screen"]);
});

test("draws the register marks in the color of the text on dark paper", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");

  const [fill, color] = await page.locator("header a svg > path").evaluate((quarters) => {
    const style = getComputedStyle(quarters);
    return [style.fill, style.color];
  });

  expect(fill).toBe(color);
});

test("prints in the light theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", media: "print" });
  await page.goto("/");
  const light = await readDesk(page);

  await page.emulateMedia({ colorScheme: "dark", media: "print" });

  expect(await readDesk(page)).toBe(light);
  expect(await readInkMixing(page)).toEqual(["multiply"]);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`keeps every control readable under the pointer in the ${colorScheme} theme`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Touch screens have no pointer.");
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme });
    await page.goto("/");
    await expect(page.locator("[data-assembly]")).toHaveAttribute("data-ready", "true");

    await hideCursors(page);
    for (const control of await page.locator("a, button").all()) {
      await control.hover();
      await control.evaluate((element) => element.setAttribute("data-hovered", ""));
      await expectReadable(new AxeBuilder({ page }).include("[data-hovered]"));
      await control.evaluate((element) => element.removeAttribute("data-hovered"));
    }
  });
}
