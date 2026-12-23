import type { Page } from "@playwright/test";

import { siteUrl } from "@/config/site";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

import { expect, test } from "./fixtures";

const pages = [
  { path: "/", lang: "en", messages: en },
  { path: "/pl/", lang: "pl", messages: pl },
] as const;

/**
 * How far the sheet is from where it should stand: the middle of the space under the sticky
 * header, or right under the header when it is taller than that space. None when it is shown.
 */
function offsetFromPlace(page: Page, chapter: string) {
  return page.evaluate((id) => {
    const header = document.querySelector("header")!.getBoundingClientRect().bottom;
    const sheet = document.getElementById(id)!.getBoundingClientRect();
    const space = window.innerHeight - header;
    const place = sheet.height > space ? header : header + (space - sheet.height) / 2;

    return Math.abs(Math.round(sheet.top - place));
  }, `sheet-${chapter}`);
}

/**
 * The sheet stands in its place; after a link it also has the focus, which Back, Forward and an
 * address leave alone.
 */
async function expectSheetShown(page: Page, chapter: string, { focused = true } = {}) {
  await expect.poll(() => offsetFromPlace(page, chapter)).toBeLessThanOrEqual(1);
  const sheet = page.locator(`#sheet-${chapter}`);

  await (focused ? expect(sheet).toBeFocused() : expect(sheet).not.toBeFocused());
}

async function expectCoverTop(page: Page, name: string, { focused = true } = {}) {
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  const heading = page.getByRole("heading", { level: 1, name });

  await (focused ? expect(heading).toBeFocused() : expect(heading).not.toBeFocused());
}

async function openFinished(page: Page, path: string) {
  // The finished sheets, so that their links answer at once.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path);

  for (const sheet of await page.locator("[data-assembly]").all()) {
    await expect(sheet).toHaveAttribute("data-ready", "true");
  }
}

for (const { path, lang, messages } of pages) {
  test.describe(`the ${lang} sheets`, () => {
    test("open from the cover at their own address, and Back returns to the cover", async ({ page }) => {
      await openFinished(page, path);

      await page.getByRole("link", { name: messages.Cover.experience }).click();

      await expect(page).toHaveURL(`${path}freelance/`);
      await expect(page).toHaveTitle(`${messages.Site.name} — ${messages.Chapters.freelance.name}`);
      await expectSheetShown(page, "freelance");

      await page.goBack();

      await expect(page).toHaveURL(path);
      await expect(page).toHaveTitle(`${messages.Site.name} — ${messages.Site.role}`);
      await expectCoverTop(page, messages.Site.name, { focused: false });

      await page.goForward();

      await expect(page).toHaveURL(`${path}freelance/`);
      await expectSheetShown(page, "freelance");
    });

    test("lead from the cover to the first project of one's own", async ({ page }) => {
      await openFinished(page, path);

      await page.getByRole("link", { name: messages.Cover.projects }).click();

      await expect(page).toHaveURL(`${path}tridid/`);
      await expectSheetShown(page, "tridid");
    });

    test("lead on from one to the next by the rail, and from the last one back to the cover", async ({ page }) => {
      await openFinished(page, path);
      const firstSheet = page.locator("#sheet-freelance");

      await firstSheet.getByRole("link", { name: messages.Chapters["nowy-styl"].name }).click();

      await expect(page).toHaveURL(`${path}nowy-styl/`);
      await expectSheetShown(page, "nowy-styl");

      await page.locator("#sheet-education").getByRole("link", { name: messages.Sheet.top }).click();

      await expect(page).toHaveURL(path);
      await expectCoverTop(page, messages.Site.name);
    });

    test("lead to the address already open once more", async ({ page }) => {
      await openFinished(page, path);

      await page.locator("#sheet-education").getByRole("link", { name: messages.Sheet.top }).click();

      await expect(page).toHaveURL(path);
      await expectCoverTop(page, messages.Site.name);
    });

    test("lead back to the cover by the brand", async ({ page }) => {
      await openFinished(page, `${path}workshops/`);

      await page.getByRole("link", { name: messages.Site.brand }).click();

      await expect(page).toHaveURL(path);
      await expectCoverTop(page, messages.Site.name);
    });

    test("keep the sheet open when switching language, also after a link", async ({ page }) => {
      const other = pages.find((each) => each.lang !== lang)!;

      await openFinished(page, `${path}nowy-styl/`);

      await page.locator("#sheet-nowy-styl").getByRole("link", { name: messages.Chapters.worldline.name }).click();
      await expect(page).toHaveURL(`${path}worldline/`);
      await page
        .getByRole("link", { name: messages.Header.language.replace("{code}", other.lang.toUpperCase()) })
        .click();

      // The other language is another root layout, so the switch loads the whole page.
      await page.waitForURL(`${other.path}worldline/`);
      await expectSheetShown(page, "worldline", { focused: false });

      await page
        .getByRole("link", { name: other.messages.Header.language.replace("{code}", lang.toUpperCase()) })
        .click();

      await page.waitForURL(`${path}worldline/`);
      await expectSheetShown(page, "worldline", { focused: false });
    });

    for (const viewport of [
      { width: 1024, height: 1180 },
      { width: 1024, height: 1366 },
    ]) {
      test(`show the last sheet in the middle on a ${viewport.width}×${viewport.height} screen`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await openFinished(page, `${path}education/`);

        await expectSheetShown(page, "education", { focused: false });

        await openFinished(page, `${path}workshops/`);
        await page.locator("#sheet-workshops").getByRole("link", { name: messages.Chapters.education.name }).click();

        await expect(page).toHaveURL(`${path}education/`);
        await expectSheetShown(page, "education");
      });
    }

    test("open at the sheet of the address, which names itself to search engines", async ({ page }) => {
      await openFinished(page, `${path}tridid/`);

      await expectSheetShown(page, "tridid", { focused: false });
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page).toHaveTitle(`${messages.Site.name} — ${messages.Chapters.tridid.name}`);
      const canonical = page.locator('head link[rel="canonical"]');

      await expect(canonical).toHaveAttribute("href", new URL(`${path}tridid/`, siteUrl).href);
      const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!) as {
        url: string;
      };

      expect(data.url).toBe(new URL(`${path}tridid/`, siteUrl).href);
    });
  });
}
