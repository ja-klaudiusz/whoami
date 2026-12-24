import type { Page } from "@playwright/test";

import { chapters, getSheetNumber, sheetCount, type Chapter } from "@/config/sheets";
import { siteUrl } from "@/config/site";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { formatSheetNumber } from "@/utils/format";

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

/**
 * The page names the sheet of its address once, in its title, its description, its addresses and
 * its picture for search engines and social networks, and in its structured data.
 */
async function expectHeadOf(page: Page, address: string, title: string, description: string) {
  const url = new URL(address, siteUrl).href;
  const head = page.locator("head");

  await expect(page.locator("title")).toHaveCount(1);
  await expect(page).toHaveTitle(title);
  await expect(head.locator('meta[name="description"]')).toHaveAttribute("content", description);
  await expect(head.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
  await expect(head.locator('meta[property="og:url"]')).toHaveAttribute("content", url);
  await expect(head.locator('meta[property="og:title"]')).toHaveAttribute("content", title);
  await expect(head.locator('meta[property="og:image"]')).toHaveAttribute("content", `${url}opengraph-image.png`);
  await expect(head.locator('meta[name="twitter:image"]')).toHaveAttribute("content", `${url}opengraph-image.png`);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!) as {
    url: string;
  };

  expect(data.url).toBe(url);
}

/**
 * Scrolls at once, to the sheet in the middle of the window, then by the distance. Tells where the
 * page stopped.
 */
function scrollToSheet(page: Page, chapter: string, by = 0) {
  return page.locator(`#sheet-${chapter}`).evaluate((sheet, distance) => {
    sheet.scrollIntoView({ block: "center", behavior: "instant" });
    window.scrollBy({ top: distance, behavior: "instant" });

    return window.scrollY;
  }, by);
}

const countEntries = (page: Page) => page.evaluate(() => history.length);
const readScroll = (page: Page) => page.evaluate(() => window.scrollY);

/** Gives a scroll the time to end, and the page the half second it stands still for a stop. */
async function settle(page: Page) {
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 700)));
}

/** Waits until the page stops moving, and tells where it stopped. */
async function waitForStop(page: Page) {
  // Read some frames apart, since the page can stand still for a frame in a smooth scroll.
  const isStill = () =>
    page.evaluate(
      () =>
        new Promise<boolean>((resolve) => {
          const before = window.scrollY;

          setTimeout(() => resolve(window.scrollY === before), 200);
        }),
    );

  await expect.poll(isStill).toBe(true);
  await settle(page);

  return readScroll(page);
}

/** How far the middle of the space under the header is down the sheet, as a share of its height. */
function measurePlace(page: Page, chapter: string) {
  return page.evaluate((id) => {
    const header = document.querySelector("header")!.getBoundingClientRect().bottom;
    const sheet = document.getElementById(id)!.getBoundingClientRect();

    return (header + (window.innerHeight - header) / 2 - sheet.top) / sheet.height;
  }, `sheet-${chapter}`);
}

/**
 * The address of the sheet in view: the last one whose top has passed the middle of the space
 * under the header, or the last one at the bottom of the page.
 */
function findAddressInView(page: Page, path: string) {
  return page.evaluate(
    ({ ids, home }) => {
      const header = document.querySelector("header")!.getBoundingClientRect().bottom;
      const middle = header + (window.innerHeight - header) / 2;
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const passed = ids.filter((id) => document.getElementById(`sheet-${id}`)!.getBoundingClientRect().top <= middle);
      const chapter = window.scrollY >= end - 2 ? ids.at(-1) : passed.at(-1);

      return chapter ? `${home}${chapter}/` : home;
    },
    { ids: [...chapters], home: path },
  );
}

/** Marks the document, so that a test can tell it was never loaded again. */
async function markDocument(page: Page) {
  await page.evaluate(() => {
    (window as Window & { marked?: boolean }).marked = true;
  });
}

async function expectSameDocument(page: Page) {
  expect(await page.evaluate(() => (window as Window & { marked?: boolean }).marked)).toBe(true);
}

/** Records where the page stands in every frame from now on. */
async function recordScroll(page: Page) {
  await page.evaluate(() => {
    const frames: number[] = [];

    (window as Window & { scrollFrames?: number[] }).scrollFrames = frames;

    const record = () => {
      frames.push(window.scrollY);
      if (frames.length < 600) requestAnimationFrame(record);
    };

    requestAnimationFrame(record);
  });

  /** How many frames stood between the two places: none when the page moved at once. */
  return (from: number, to: number) =>
    page.evaluate(
      ({ low, high }) =>
        new Set(
          (window as Window & { scrollFrames?: number[] }).scrollFrames!.filter((y) => y > low + 1 && y < high - 1),
        ).size,
      { low: Math.min(from, to), high: Math.max(from, to) },
    );
}

/** Steps through the history and tells where the page stands right after the step. */
function traverseAndRead(page: Page, step: "back" | "forward") {
  return page.evaluate(
    (direction) =>
      new Promise<number>((resolve) => {
        window.addEventListener("popstate", () => setTimeout(() => resolve(window.scrollY)), { once: true });
        history[direction]();
      }),
    step,
  );
}

/** Moves the mouse over the middle of the page, where the wheel scrolls it. */
async function pointAtPage(page: Page) {
  const { width, height } = page.viewportSize()!;

  await page.mouse.move(width / 2, height / 2);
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

    test("lead from the chapters to a sheet like the rails, marking the page of the address", async ({ page }) => {
      await openFinished(page, `${path}tridid/`);
      const menu = page.getByRole("button", { name: messages.Header.menu });
      const chaptersDialog = page.getByRole("dialog", { name: messages.Header.menu });

      await menu.click();

      await expect(chaptersDialog).toBeVisible();
      await expect(chaptersDialog.locator('a[aria-current="page"]')).toContainText(messages.Chapters.tridid.name);

      await chaptersDialog.getByRole("link", { name: messages.Chapters.worldline.name }).click();

      await expect(chaptersDialog).toBeHidden();
      await expect(page).toHaveURL(`${path}worldline/`);
      await expectSheetShown(page, "worldline");

      await menu.click();
      await chaptersDialog.getByRole("link", { name: messages.Header.profile }).click();

      await expect(page).toHaveURL(path);
      await expectCoverTop(page, messages.Site.name);
    });

    test("close the chapters on Escape, the close button, and a click outside, back on the menu button", async ({
      page,
    }) => {
      await openFinished(page, path);
      const menu = page.getByRole("button", { name: messages.Header.menu });
      const chaptersDialog = page.getByRole("dialog", { name: messages.Header.menu });

      const closeWays = [
        () => page.keyboard.press("Escape"),
        () => chaptersDialog.getByRole("button", { name: messages.Header.close }).click(),
        // The backdrop takes the corner of the window, outside the box of the dialog.
        () => page.mouse.click(2, 2),
      ];

      // Opened from the keyboard, since WebKit does not focus a button on a click, so it would
      // have no focus to hand back.
      for (const close of closeWays) {
        await menu.focus();
        await page.keyboard.press("Enter");
        await expect(chaptersDialog).toBeVisible();

        await close();

        await expect(chaptersDialog).toBeHidden();
        await expect(menu).toBeFocused();
        await expect(page).toHaveURL(path);
      }
    });

    test("hold the page still behind the open chapters", async ({ page, isMobile, browserName }) => {
      test.skip(isMobile && browserName === "webkit", "Playwright turns no wheel in mobile WebKit.");
      await openFinished(page, path);
      const chaptersDialog = page.getByRole("dialog", { name: messages.Header.menu });

      await page.getByRole("button", { name: messages.Header.menu }).click();
      await expect(chaptersDialog).toBeVisible();
      // Over the backdrop, which would hand the wheel to the page.
      await page.mouse.move(2, 2);
      await page.mouse.wheel(0, 600);
      await settle(page);

      expect(await readScroll(page)).toBe(0);

      await page.keyboard.press("Escape");
      await page.mouse.wheel(0, 600);

      await expect.poll(() => readScroll(page)).toBeGreaterThan(0);
    });

    test("scroll the chapters in a box of their own, so the scrollbar is not the backdrop", async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 400 });
      await openFinished(page, path);
      const chaptersDialog = page.getByRole("dialog", { name: messages.Header.menu });

      await page.getByRole("button", { name: messages.Header.menu }).click();
      await expect(chaptersDialog).toBeVisible();

      const overflows = await chaptersDialog.evaluate((dialog) =>
        [dialog, dialog.firstElementChild!].map((box) => box.scrollHeight > box.clientHeight),
      );

      expect(overflows).toEqual([false, true]);
    });

    test("lead to the address already open once more, with no entry of its own", async ({ page }) => {
      await openFinished(page, path);
      await page.evaluate(() => window.scrollBy({ top: 120, behavior: "instant" }));
      await settle(page);
      const entries = await countEntries(page);

      await page.getByRole("link", { name: messages.Site.brand }).click();

      await expect(page).toHaveURL(path);
      await expectCoverTop(page, messages.Site.name);
      expect(await countEntries(page)).toBe(entries);
    });

    test("add no second entry for a link followed again while the router is on its way", async ({ page }) => {
      await openFinished(page, path);
      await markDocument(page);
      const entries = await countEntries(page);
      const link = page.getByRole("link", { name: messages.Cover.experience });

      await link.click();
      // The same link once more, and again, before the router has arrived.
      await link.dispatchEvent("click");
      await link.dispatchEvent("click");

      await expect(page).toHaveURL(`${path}freelance/`);
      await waitForStop(page);
      expect(await countEntries(page)).toBe(entries + 1);

      await page.goBack();
      await expect(page).toHaveURL(path);
      await expectSameDocument(page);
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

    test("align each visited sheet on Back and Forward without reloading or adding entries", async ({
      page,
      browserName,
      isMobile,
    }) => {
      test.skip(isMobile && browserName === "webkit", "Mobile WebKit has no Playwright wheel.");
      await openFinished(page, path);
      await markDocument(page);
      await pointAtPage(page);
      const entries = await countEntries(page);
      const stops = ["freelance", "nowy-styl", "tridid"];

      for (const id of stops) {
        const distance = await page
          .locator(`#sheet-${id}`)
          .evaluate((sheet) => Math.round(sheet.getBoundingClientRect().top - window.innerHeight * 0.18));

        await page.mouse.wheel(0, distance);
        await waitForStop(page);
        await expect(page).toHaveURL(`${path}${id}/`);
      }

      expect(await countEntries(page)).toBe(entries + 3);
      await page.emulateMedia({ reducedMotion: "no-preference" });

      for (const id of stops.slice(0, -1).reverse()) {
        await page.goBack();
        await expect(page).toHaveURL(`${path}${id}/`);
        await expectSheetShown(page, id, { focused: false });
      }

      await page.goBack();
      await expect(page).toHaveURL(path);
      await expectCoverTop(page, messages.Site.name, { focused: false });

      for (const id of stops) {
        await page.goForward();
        await expect(page).toHaveURL(`${path}${id}/`);
        await expectSheetShown(page, id, { focused: false });
      }

      expect(await countEntries(page)).toBe(entries + 3);
      await expectSameDocument(page);
    });

    test("restore a link and a scroll stop and discard forward stops on a new branch", async ({ page }) => {
      await openFinished(page, path);

      await page.getByRole("link", { name: messages.Cover.projects }).click();
      await waitForStop(page);
      await scrollToSheet(page, "worldline", 70);
      await expect(page).toHaveURL(`${path}worldline/`);
      await page.goBack();
      await expect(page).toHaveURL(`${path}tridid/`);
      await page.goForward();
      await expect(page).toHaveURL(`${path}worldline/`);
      await page.goBack();
      await expect(page).toHaveURL(`${path}tridid/`);
      await settle(page);
      await scrollToSheet(page, "education", 0);
      await expect(page).toHaveURL(`${path}education/`);
      await settle(page);
      await page.goForward();
      await expect(page).toHaveURL(`${path}education/`);
    });

    test("follow the sheet in view as the wheel scrolls either way, and retain the stops", async ({
      page,
      browserName,
      isMobile,
    }) => {
      test.skip(isMobile && browserName === "webkit", "Playwright turns no wheel in mobile WebKit.");
      const other = pages.find((each) => each.lang !== lang)!;
      const languageSwitch = page.getByRole("link", {
        name: messages.Header.language.replace("{code}", other.lang.toUpperCase()),
      });

      await openFinished(page, path);
      await markDocument(page);
      const entries = await countEntries(page);

      await pointAtPage(page);

      for (const [down, up] of [
        [2600, 0],
        [1800, -700],
        [400, -1500],
      ]) {
        await page.mouse.wheel(0, down);
        await page.mouse.wheel(0, up);
        const stopped = await waitForStop(page);
        const address = await findAddressInView(page, path);
        const chapter = chapters.find((each) => address.endsWith(`/${each}/`));

        await expect(page).toHaveURL(address);
        await expect(page).toHaveTitle(
          `${messages.Site.name} — ${chapter ? messages.Chapters[chapter].name : messages.Site.role}`,
        );
        await expect(languageSwitch).toHaveAttribute("href", `${other.path}${chapter ? `${chapter}/` : ""}`);
        // The page and the focus stay where the visitor left them.
        expect(await readScroll(page)).toBe(stopped);
        await expect(page.locator("body")).toBeFocused();
      }

      expect(await countEntries(page)).toBeGreaterThan(entries);
      await expectSameDocument(page);
    });

    test("leave the address of the last sheet the visitor passed in a quick scroll", async ({ page }) => {
      await openFinished(page, path);
      const entries = await countEntries(page);

      await page.evaluate(() => {
        for (const id of ["freelance", "nowy-styl", "worldline", "tridid", "rdc-core", "healook"]) {
          document.getElementById(`sheet-${id}`)!.scrollIntoView({ block: "center", behavior: "instant" });
        }
      });

      await expect(page).toHaveURL(`${path}healook/`);
      await settle(page);
      expect(await countEntries(page)).toBe(entries + 1);
    });

    test("keep an entry for each link, also for links followed one right after another", async ({ page }) => {
      await openFinished(page, path);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await markDocument(page);
      const entries = await countEntries(page);

      await page.getByRole("link", { name: messages.Cover.experience }).click();
      // The next link while the page still scrolls to the first one.
      await page
        .locator("#sheet-freelance")
        .getByRole("link", { name: messages.Chapters["nowy-styl"].name })
        .dispatchEvent("click");

      await expect(page).toHaveURL(`${path}nowy-styl/`);
      await expectSheetShown(page, "nowy-styl");
      await waitForStop(page);
      expect(await countEntries(page)).toBe(entries + 2);

      await page.goBack();
      await expect(page).toHaveURL(`${path}freelance/`);
      await expectSheetShown(page, "freelance", { focused: false });

      await page.goBack();
      await expect(page).toHaveURL(path);
      await expectCoverTop(page, messages.Site.name, { focused: false });
      await expectSameDocument(page);
    });

    test("align the sheet smoothly on traversal, also after resizing", async ({ page }) => {
      await openFinished(page, path);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await markDocument(page);

      await scrollToSheet(page, "tridid", 150);
      await settle(page);
      await expect(page).toHaveURL(`${path}tridid/`);
      expect(await offsetFromPlace(page, "tridid")).toBeGreaterThan(10);

      await page.getByRole("link", { name: messages.Site.brand }).click();
      await expect(page).toHaveURL(path);
      await expectCoverTop(page, messages.Site.name);
      await waitForStop(page);
      const framesBetween = await recordScroll(page);

      await page.goBack();
      await expect(page).toHaveURL(`${path}tridid/`);
      await expectSheetShown(page, "tridid", { focused: false });
      expect(await framesBetween(0, await readScroll(page))).toBeGreaterThan(1);
      await expect(page.getByRole("heading", { level: 1, name: messages.Site.name })).toBeFocused();

      const { width, height } = page.viewportSize()!;

      await page.goForward();
      await expectCoverTop(page, messages.Site.name);
      await waitForStop(page);
      await page.setViewportSize({ width: Math.round(width * 0.8), height });
      await page.goBack();
      await expect(page).toHaveURL(`${path}tridid/`);
      await waitForStop(page);
      await expectSheetShown(page, "tridid", { focused: false });
      await expectSameDocument(page);
    });

    test("return at once on Back and Forward for a visitor who asks for reduced motion", async ({ page }) => {
      await openFinished(page, path);

      await scrollToSheet(page, "worldline", 150);
      await settle(page);
      expect(await offsetFromPlace(page, "worldline")).toBeGreaterThan(10);
      // The entries are in the history once the router arrives, so Back stays on the page.
      await expect(page).toHaveURL(`${path}worldline/`);

      await page.getByRole("link", { name: messages.Site.brand }).click();
      await expectCoverTop(page, messages.Site.name);
      await expect(page).toHaveURL(path);
      await settle(page);

      const immediate = await traverseAndRead(page, "back");

      await expectSheetShown(page, "worldline", { focused: false });
      expect(immediate).toBe(await readScroll(page));
      await expect(page).toHaveURL(`${path}worldline/`);
      expect(await traverseAndRead(page, "forward")).toBe(0);
    });

    test("leave the address of the sheet the visitor stops at, when they cut the scroll of a link short", async ({
      page,
    }) => {
      await openFinished(page, path);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      const entries = await countEntries(page);

      await page.getByRole("link", { name: messages.Cover.projects }).click();
      await expect.poll(() => readScroll(page)).toBeGreaterThan(300);
      // A key, which cuts the scroll short in every browser; the wheel does not in all of them.
      await page.keyboard.press("PageUp");
      await waitForStop(page);

      const address = await findAddressInView(page, path);

      expect(address).not.toBe(`${path}tridid/`);
      await expect(page).toHaveURL(address);
      expect(await countEntries(page)).toBe(entries + 1);
    });

    test("take the address to the last sheet at the bottom of the page", async ({ page }) => {
      await openFinished(page, path);

      await page.evaluate(() => {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
      });

      await expect(page).toHaveURL(`${path}education/`);
    });

    test("end the page with the footer, under the last sheet", async ({ page }) => {
      await openFinished(page, path);

      await page.evaluate(() => {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
      });

      const footer = page.getByRole("contentinfo");

      await expect(footer.getByRole("heading", { name: messages.Footer.title })).toBeInViewport();

      const { sheetBottom, footerTop, footerBottom, pageBottom } = await page.evaluate(() => {
        const sheet = document.getElementById("sheet-education")!.getBoundingClientRect();
        const box = document.querySelector("footer")!.getBoundingClientRect();

        return {
          sheetBottom: sheet.bottom,
          footerTop: box.top,
          footerBottom: Math.round(box.bottom + window.scrollY),
          pageBottom: document.documentElement.scrollHeight,
        };
      });

      expect(footerTop).toBeGreaterThan(sheetBottom);
      expect(footerBottom).toBe(pageBottom);
    });

    test("add no entry to a page opened at a sheet, and return to the place left after a reload", async ({ page }) => {
      await openFinished(page, `${path}worldline/`);
      const entries = await countEntries(page);

      await expectSheetShown(page, "worldline", { focused: false });
      await settle(page);
      expect(await countEntries(page)).toBe(entries);

      await scrollToSheet(page, "tridid", 120);
      await expect(page).toHaveURL(`${path}tridid/`);
      await settle(page);
      const place = await measurePlace(page, "tridid");

      await page.reload();

      await expect(page).toHaveURL(`${path}tridid/`);
      await expect.poll(() => measurePlace(page, "tridid")).toBeCloseTo(place, 2);
      await expect(page.locator("#sheet-tridid")).not.toBeFocused();
    });

    test("leave a link clicked with a modifier key to the browser", async ({ page, context }) => {
      await openFinished(page, path);
      const entries = await countEntries(page);
      const opened = context.waitForEvent("page");

      await page.getByRole("link", { name: messages.Cover.experience }).click({ modifiers: ["ControlOrMeta"] });

      await expect(await opened).toHaveURL(new RegExp(`${path}freelance/$`));
      await expect(page).toHaveURL(path);
      expect(await countEntries(page)).toBe(entries);
    });

    test("name the page and the edition line after the sheet in view, without reloading", async ({ page }) => {
      const header = page.getByRole("banner");
      const chapterTitle = (chapter: Chapter) => `${messages.Site.name} — ${messages.Chapters[chapter].name}`;

      const expectEdition = (chapter: Chapter) =>
        expect(header).toContainText(
          messages.Header.sheet
            .replace("{number}", formatSheetNumber(getSheetNumber(chapter)))
            .replace("{total}", formatSheetNumber(sheetCount))
            .replace("{name}", messages.Chapters[chapter].name),
        );

      await openFinished(page, path);
      await markDocument(page);
      await expectHeadOf(page, path, `${messages.Site.name} — ${messages.Site.role}`, messages.Site.bio);
      await expect(header).toContainText(messages.Header.edition);

      await page.getByRole("link", { name: messages.Cover.projects }).click();
      await expect(page).toHaveURL(`${path}tridid/`);
      await expectHeadOf(page, `${path}tridid/`, chapterTitle("tridid"), messages.Chapters.tridid.body);
      await expectEdition("tridid");
      await waitForStop(page);

      await scrollToSheet(page, "worldline");
      await expect(page).toHaveURL(`${path}worldline/`);
      await expectHeadOf(page, `${path}worldline/`, chapterTitle("worldline"), messages.Chapters.worldline.body);
      await expectEdition("worldline");

      await page.goBack();
      await expect(page).toHaveURL(`${path}tridid/`);
      await expectHeadOf(page, `${path}tridid/`, chapterTitle("tridid"), messages.Chapters.tridid.body);
      await expectEdition("tridid");
      await expectSameDocument(page);
    });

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
