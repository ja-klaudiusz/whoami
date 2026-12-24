import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";

import { expectReadable, hideCursors } from "./accessibility";
import { expect, test } from "./fixtures";

import en from "@/messages/en.json";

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

/**
 * Which icon of the theme button shows: the first stands for the system, the second for dark, the
 * third for light.
 */
function readIcon(page: Page) {
  return page
    .getByRole("button", { name: /^(Theme|Motyw)/ })
    .locator("svg")
    .evaluateAll((icons) => icons.map((icon) => getComputedStyle(icon).display !== "none"));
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

test("goes through the themes and remembers the choice", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  const light = await readDesk(page);

  expect(await readIcon(page)).toEqual([true, false, false]);

  await page.getByRole("button", { name: "Theme: system" }).click();
  await expect(page.getByRole("button", { name: "Theme: dark" })).toBeVisible();
  const dark = await readDesk(page);

  expect(dark).not.toBe(light);
  expect(await readBrowserColor(page)).toBe(dark);
  expect(await readInkMixing(page)).toEqual(["screen"]);

  // The other language is another page with the same choice.
  await page.goto("/pl/");
  await expect(page.getByRole("button", { name: "Motyw: ciemny" })).toBeVisible();
  expect(await readDesk(page)).toBe(dark);
  expect(await readBrowserColor(page)).toBe(dark);

  // The choice wins over the system in the other direction too.
  await page.emulateMedia({ colorScheme: "dark" });
  await page.getByRole("button", { name: "Motyw: ciemny" }).click();
  await expect(page.getByRole("button", { name: "Motyw: jasny" })).toBeVisible();
  expect(await readDesk(page)).toBe(light);
  expect(await readBrowserColor(page)).toBe(light);
  expect(await readInkMixing(page)).toEqual(["multiply"]);
  expect(await readIcon(page)).toEqual([false, false, true]);

  await page.getByRole("button", { name: "Motyw: jasny" }).click();
  await expect(page.getByRole("button", { name: "Motyw: systemowy" })).toBeVisible();
  expect(await readDesk(page)).toBe(dark);
});

test("shows the chosen theme and its icon before the scripts of the page load", async ({ page }) => {
  await page.route("**/*.js", (route) => route.abort());
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const desk = await readDesk(page);

  await page.emulateMedia({ colorScheme: "dark" });

  expect(await readDesk(page)).toBe(desk);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await readIcon(page)).toEqual([false, true, false]);
});

test("prints in the light theme also when the dark one is chosen", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.goto("/");
  const dark = await readDesk(page);

  await page.emulateMedia({ media: "print" });
  const printed = await readDesk(page);

  await page.evaluate(() => delete document.documentElement.dataset.theme);

  expect(printed).not.toBe(dark);
  expect(printed).toBe(await readDesk(page));
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("follows the system and leaves out the buttons that need scripts", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");

    await expect(page.getByRole("link", { name: en.Site.brand })).toBeVisible();
    await expect(page.getByRole("button", { name: en.Header.menu })).toBeHidden();
    await expect(page.getByRole("button", { name: "Theme" })).toBeHidden();
  });
});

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

  const brand = page.getByRole("link", { name: en.Site.brand });

  const [fill, color] = await brand.locator("svg > path").evaluate((quarters) => {
    const style = getComputedStyle(quarters);

    return [style.fill, style.color];
  });

  expect(fill).toBe(color);
});

test("keeps the colors of the chairs on the second sheet in the dark theme", async ({ page }) => {
  const readChairs = () =>
    page
      .locator('#sheet-nowy-styl :is([data-step="original"], [data-step^="variant-"], [data-step="finish"]) path')
      .evaluateAll((chairs) => chairs.map((chair) => [getComputedStyle(chair).fill, getComputedStyle(chair).stroke]));

  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const light = await readChairs();

  await page.emulateMedia({ colorScheme: "dark" });

  expect(light).toHaveLength(7);
  expect(await readChairs()).toEqual(light);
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
    // Every control is measured on its own.
    test.slow();
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme });
    await page.goto("/");
    await expect(page.locator("[data-assembly]:has(main)")).toHaveAttribute("data-ready", "true");

    await hideCursors(page);

    const measureControls = async (controls: Locator) => {
      for (const control of await controls.all()) {
        await control.hover();
        await control.evaluate((element) => element.setAttribute("data-hovered", ""));
        await expectReadable(new AxeBuilder({ page }).include("[data-hovered]"));
        await control.evaluate((element) => element.removeAttribute("data-hovered"));
      }
    };

    await measureControls(page.locator("a, button").filter({ visible: true }));

    // The controls of the chapters show only in their open dialog.
    await page.getByRole("button", { name: en.Header.menu }).click();
    await measureControls(page.getByRole("dialog").locator("a, button"));
  });
}
