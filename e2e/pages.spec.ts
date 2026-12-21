import AxeBuilder from "@axe-core/playwright";

import { siteUrl } from "@/config/site";
import { viewport } from "@/config/viewport";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { describeViolations } from "@tests/helpers/violations";

import { expect, test } from "./fixtures";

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

    test("paints the browser in the color of the page", async ({ page }) => {
      await page.goto(path);

      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", String(viewport.themeColor));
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

      const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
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

    test("has no accessibility violations", async ({ page }) => {
      // The finished sheet, so that axe measures the colors visitors read.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(path);
      await expect(page.locator("[data-assembly]")).toHaveAttribute("data-ready", "true");

      const { violations } = await new AxeBuilder({ page }).analyze();

      expect(describeViolations(violations)).toEqual([]);
    });
  });
}

test("answers an unknown address with the not found page", async ({ page }) => {
  const response = await page.goto("/no-such-page/");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
});
