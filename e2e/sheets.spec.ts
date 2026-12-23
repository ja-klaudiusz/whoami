import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

import { expect, test } from "./fixtures";

const pages = [
  { path: "/", messages: en },
  { path: "/pl/", messages: pl },
] as const;

// The texts of a chapter. One with a panel of details shows it in place of its tools.
function listChapterTexts(chapter: (typeof en.Chapters)[keyof typeof en.Chapters]) {
  const { heading, period, role, body, note } = chapter;

  return [heading, period, role, body, note, ...("tools" in chapter ? [chapter.tools] : [])];
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const { path, messages } of pages) {
    test(`tells the story of every chapter on ${path}`, async ({ page }) => {
      await page.goto(path);

      for (const chapter of Object.values(messages.Chapters)) {
        const sheet = page.getByRole("region", { name: chapter.heading, exact: true });

        for (const text of listChapterTexts(chapter)) {
          await expect(sheet.getByText(text, { exact: true })).toBeVisible();
        }
      }
    });

    test(`opens the degrees and the training on ${path}`, async ({ page }) => {
      await page.goto(path);
      const { heading, details } = messages.Chapters.education;
      const sheet = page.getByRole("region", { name: heading, exact: true });
      const degrees = sheet.getByRole("table", { name: details.studies }).first();

      await expect(degrees).toBeHidden();
      await sheet.getByText(details.label, { exact: true }).click();
      await expect(degrees).toBeVisible();
      await expect(sheet.getByRole("table", { name: details.training }).first()).toBeVisible();
    });
  }
});
