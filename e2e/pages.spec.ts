import AxeBuilder from "@axe-core/playwright";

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
