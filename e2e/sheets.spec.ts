import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

import { expect, test } from "./fixtures";

const pages = [
  { path: "/", messages: en },
  { path: "/pl/", messages: pl },
] as const;

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const { path, messages } of pages) {
    test(`tells the story of every chapter on ${path}`, async ({ page }) => {
      await page.goto(path);

      for (const { heading, period, role, body, note, tools } of Object.values(messages.Chapters)) {
        const sheet = page.getByRole("region", { name: heading, exact: true });
        for (const text of [heading, period, role, body, note, tools]) {
          await expect(sheet.getByText(text, { exact: true })).toBeVisible();
        }
      }
    });
  }
});
