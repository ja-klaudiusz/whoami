import type { Page } from "@playwright/test";

import { siteUrl } from "@/config/site";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

import { expectAccessiblePage } from "./accessibility";
import { expect, test } from "./fixtures";
import { openInForcedColors, resolveSystemColor } from "./forcedColors";

const pages = [
  { path: "/", lang: "en", messages: en },
  { path: "/pl/", lang: "pl", messages: pl },
] as const;

for (const { path, lang, messages } of pages) {
  test.describe(`the ${lang} page`, () => {
    test("is in its language, with its title and the cover", async ({ page }) => {
      await page.goto(path);

      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page).toHaveTitle(`${messages.Site.name} — ${messages.Site.role}`);
      await expect(page.getByRole("heading", { level: 1, name: messages.Site.name })).toBeVisible();
      await expect(page.getByRole("main")).toContainText(messages.Site.bio);
    });

    test("tells search engines its address, its languages, and whose page it is", async ({ page }) => {
      await page.goto(path);
      const address = (to: string) => new URL(to, siteUrl).href;
      const href = (selector: string) => page.locator(`head ${selector}`).getAttribute("href");
      const content = (selector: string) => page.locator(`head ${selector}`).getAttribute("content");

      expect(new URL((await href('link[rel="canonical"]'))!).href).toBe(address(path));

      for (const [language, to] of [...pages.map((other) => [other.lang, other.path]), ["x-default", "/"]]) {
        expect(new URL((await href(`link[hreflang="${language}"]`))!).href).toBe(address(to));
      }

      expect(await content('meta[name="description"]')).toBe(messages.Site.bio);
      expect(new URL((await content('meta[property="og:url"]'))!).href).toBe(address(path));

      const data: unknown = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);

      expect(data).toMatchObject({ url: address(path), inLanguage: lang, mainEntity: { name: messages.Site.name } });
    });

    test("has a picture of itself for social networks", async ({ page, request }) => {
      await page.goto(path);
      const content = async (name: string) =>
        (await page.locator(`meta[property="og:${name}"]`).getAttribute("content"))!;

      const address = new URL(await content("image")).pathname;
      const picture = await request.get(address);

      expect(address).toBe(`${path}opengraph-image.png`);
      expect(picture.headers()["content-type"]).toBe("image/png");
      // A PNG file starts with its size: the width at byte 16 and the height at byte 20.
      const file = await picture.body();

      expect(String(file.readUInt32BE(16))).toBe(await content("image:width"));
      expect(String(file.readUInt32BE(20))).toBe(await content("image:height"));
    });

    for (const colorScheme of ["light", "dark"] as const) {
      test(`has no accessibility violations in the ${colorScheme} theme`, async ({ page }) => {
        // The finished sheet, so that axe measures the colors visitors read.
        await page.emulateMedia({ reducedMotion: "reduce", colorScheme });
        await page.goto(path);

        for (const sheet of await page.locator("[data-assembly]").all()) {
          await expect(sheet).toHaveAttribute("data-ready", "true");
        }

        await expectAccessiblePage(page);
      });
    }
  });
}

for (const [index, { path, lang, messages }] of pages.entries()) {
  const other = pages[1 - index];

  test(`opens the ${lang} CV from the profile on the cover`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.getByRole("link", { name: messages.Profile.next.value }).click();

    await expect(page).toHaveURL(new RegExp(`${path}cv/$`));
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page).toHaveTitle(`${messages.Site.name} — ${messages.Cv.title}`);
    await expect(page.getByRole("link", { name: messages.Cv.download })).toBeVisible();
    await expectAccessiblePage(page);
  });

  test(`names the addresses of the ${lang} CV and links to it in the other language`, async ({ page }) => {
    await page.goto(`${path}cv/`);
    const href = (selector: string) => page.locator(`head ${selector}`).getAttribute("href");
    const address = (to: string) => new URL(`${to}cv/`, siteUrl).href;

    expect(await href('link[rel="canonical"]')).toBe(address(path));

    for (const [language, to] of [...pages.map((each) => [each.lang, each.path]), ["x-default", "/"]]) {
      expect(await href(`link[hreflang="${language}"]`)).toBe(address(to));
    }

    const name = messages.Header.language.replace("{code}", other.lang.toUpperCase());

    await expect(page.getByRole("link", { name })).toHaveAttribute("href", `${other.path}cv/`);
  });

  test(`returns from the ${lang} CV to the cover by the brand`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${path}cv/`);
    await page.getByRole("link", { name: messages.Site.brand }).click();

    await page.waitForURL((url) => url.pathname === path);
    await expect(page.getByRole("heading", { level: 1, name: messages.Site.name })).toBeVisible();

    for (const sheet of await page.locator("[data-assembly]").all()) {
      await expect(sheet).toHaveAttribute("data-ready", "true");
    }

    await page.goBack();
    await expect(page.getByRole("link", { name: messages.Cv.download })).toBeVisible();
  });
}

test("answers an unknown address with the not found page", async ({ page }) => {
  const response = await page.goto("/no-such-page/");

  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle(`${en.Site.name} — ${en.NotFound.title} / ${pl.NotFound.title}`);
  await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();

  for (const { path, lang, messages } of pages) {
    const notice = page.locator(`section[lang="${lang}"]`);

    await expect(notice.getByRole("heading", { name: messages.NotFound.title })).toBeVisible();
    await expect(notice.getByRole("link", { name: messages.NotFound.home })).toHaveAttribute("href", path);
  }

  await expectAccessiblePage(page);
});

test("serves the licenses of its fonts", async ({ request }) => {
  for (const file of ["Anton-OFL.txt", "Geist-OFL.txt"]) {
    const response = await request.get(`/fonts/${file}`);

    expect(response.status()).toBe(200);
    expect(await response.text()).toContain("SIL OPEN FONT LICENSE Version 1.1");
  }
});

test.describe("the reading bar", () => {
  const findBar = (page: Page) => page.getByRole("banner").locator(':scope > [aria-hidden="true"]');

  test("grows along the middle of the header border with the part of the page read", async ({ page }) => {
    // The finished sheets, so that the page keeps its height while it scrolls.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const measure = () =>
      findBar(page).evaluate((bar) => {
        const header = bar.parentElement;

        if (!header) throw new Error("The bar is outside the header.");

        const barBox = bar.getBoundingClientRect();
        const headerBox = header.getBoundingClientRect();

        return {
          barShare: barBox.width / headerBox.width,
          overBorder: headerBox.bottom - barBox.top,
          underBorder: barBox.bottom - headerBox.bottom,
        };
      });

    const scrollTo = (readShare: number) =>
      page.evaluate((share) => {
        window.scrollTo(0, (document.documentElement.scrollHeight - window.innerHeight) * share);
      }, readShare);

    expect(await measure()).toMatchObject({ barShare: 0, overBorder: 2, underBorder: 1 });

    await scrollTo(0.5);
    await expect.poll(async () => (await measure()).barShare).toBeCloseTo(0.5, 2);

    await scrollTo(1);
    await expect.poll(async () => (await measure()).barShare).toBeCloseTo(1, 2);
  });

  test("takes the color of the text in forced colors", async ({ page }) => {
    await openInForcedColors(page, "/");

    const canvasText = await resolveSystemColor(page, "CanvasText");
    const bar = findBar(page);

    await expect(bar).toHaveCSS("background-image", "none");
    await expect(bar).toHaveCSS("background-color", canvasText);
  });
});
