import type { Page } from "@playwright/test";

import { consentStorageKey, containerId } from "@/config/analytics";
import en from "@/messages/en.json";

import { expect, test } from "./fixtures";

const { Consent } = en;

const findCard = (page: Page) => page.getByRole("complementary", { name: Consent.title });

/** The scripts of the page have run, the card's among them. */
async function waitForScripts(page: Page) {
  await expect(page.locator("[data-assembly][data-ready]").first()).toBeAttached();
}

test.describe("a first visit", () => {
  test.use({ chosenConsent: null });

  test("asks once, and the card goes for good with the choice", async ({ page }) => {
    await page.goto("/");
    await findCard(page).getByRole("button", { name: Consent.decline }).click();

    await expect(findCard(page)).toBeHidden();
    expect(await page.evaluate((key) => localStorage.getItem(key), consentStorageKey)).toContain("denied");
    await page.reload();
    await waitForScripts(page);
    await expect(findCard(page)).toBeHidden();
  });

  test("loads the container only once the visitor agrees", async ({ page }) => {
    test.skip(!containerId, "A build without a container loads nothing.");
    const requests: string[] = [];

    page.on("request", (request) => {
      if (request.url().includes("googletagmanager.com")) requests.push(request.url());
    });
    await page.goto("/");
    await expect(findCard(page)).toBeVisible();
    expect(requests).toEqual([]);

    await findCard(page).getByRole("button", { name: Consent.accept }).click();

    await expect(findCard(page)).toBeHidden();
    await expect.poll(() => requests).toEqual([expect.stringContaining(`id=${containerId}`)]);
  });
});

test.describe("without JavaScript", () => {
  test.use({ chosenConsent: null, javaScriptEnabled: false });

  test("neither asks nor offers the settings, since nothing is measured", async ({ page }) => {
    await page.goto("/");

    const settings = page.getByRole("button", { name: Consent.settings, includeHidden: true });

    await expect(page.getByRole("contentinfo")).toBeVisible();
    // Rendered, so only the missing scripts hide it.
    await expect(settings).toBeAttached();
    await expect(settings).toBeHidden();
    await expect(findCard(page)).toBeHidden();
  });
});

test("opens the card again from the footer, and closes it with Escape", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await waitForScripts(page);
  const settings = page.getByRole("contentinfo").getByRole("button", { name: Consent.settings });

  // From the keyboard, which gets the focus back: Safari gives none to a button clicked.
  await settings.focus();
  await page.keyboard.press("Enter");
  await expect(findCard(page)).toBeVisible();
  await expect(findCard(page)).toContainText(Consent.off);

  await findCard(page).getByRole("button", { name: Consent.decline }).focus();
  await page.keyboard.press("Escape");
  await expect(findCard(page)).toBeHidden();
  await expect(settings).toBeFocused();
});
