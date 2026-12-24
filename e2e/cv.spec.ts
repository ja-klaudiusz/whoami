import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

import { expectAccessiblePage } from "./accessibility";
import { expect, test } from "./fixtures";

// The size of an A4 page in CSS pixels, at whose width the page prints.
const pageWidth = (210 * 96) / 25.4;
const pageHeight = (297 * 96) / 25.4;

for (const [path, messages] of [
  ["/cv/", en],
  ["/pl/cv/", pl],
] as const) {
  test.describe(`the CV at ${path}`, () => {
    for (const colorScheme of ["light", "dark"] as const) {
      test(`has no accessibility violations in the ${colorScheme} theme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(path);

        await expectAccessiblePage(page);
      });
    }

    test("prints the page", async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => {
        window.print = () => {
          document.body.dataset.printed = "true";
        };
      });
      await page.getByRole("button", { name: messages.Cv.print }).click();

      await expect(page.locator("body")).toHaveAttribute("data-printed", "true");
    });

    test("downloads its PDF", async ({ page, request }) => {
      await page.goto(path);
      const response = await request.get(messages.Cv.pdf);

      await expect(page.getByRole("link", { name: messages.Cv.download })).toHaveAttribute("href", messages.Cv.pdf);
      expect(response.headers()["content-type"]).toBe("application/pdf");
      expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
    });

    test("names the picture shared with its link, which the build made", async ({ page, request }) => {
      await page.goto(path);
      const address = await page.locator('head meta[property="og:image"]').getAttribute("content");
      const picture = await request.get(new URL(address!).pathname);

      expect(new URL(address!).pathname).toBe(`${path}opengraph-image.png`);
      expect(picture.headers()["content-type"]).toBe("image/png");
    });

    test("prints each of its two sheets on an A4 page, without the header and the controls", async ({ page }) => {
      await page.setViewportSize({ width: Math.ceil(pageWidth), height: Math.ceil(pageHeight) });
      await page.emulateMedia({ media: "print" });
      await page.goto(path);

      await expect(page.getByRole("banner")).toBeHidden();
      await expect(page.getByRole("button", { name: messages.Cv.print })).toBeHidden();
      await expect(page.getByRole("link", { name: messages.Cv.download })).toBeHidden();

      const sheets = await page
        .locator("[data-cv-page]")
        .evaluateAll((items) => items.map((item) => item.getBoundingClientRect()));

      expect(sheets).toHaveLength(2);

      for (const { width, height } of sheets) {
        expect(width).toBeCloseTo(pageWidth, 0);
        expect(height).toBeLessThanOrEqual(pageHeight);
      }
    });
  });
}
