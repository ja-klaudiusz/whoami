import { expect, test as base } from "@playwright/test";

import { serializeConsent, type Consent } from "@/analytics/consent";
import { consentStorageKey } from "@/config/analytics";

interface Fixtures {
  /**
   * The choice the visitor made before the test, or none for the tests of the card. Not
   * `undefined`, which gives an option back its default:
   * https://playwright.dev/docs/test-fixtures#fixtures-options
   */
  chosenConsent: Consent | null;
  analytics: undefined;
  pageErrors: undefined;
}

export const test = base.extend<Fixtures>({
  // The visitor of a test has chosen already, so the card that asks covers nothing of the page.
  chosenConsent: ["denied", { option: true }],
  analytics: [
    async ({ context, chosenConsent }, runTest) => {
      // Nothing a test does ever reaches the container that measures the real visitors.
      await context.route("https://www.googletagmanager.com/**", (route) =>
        route.fulfill({ contentType: "text/javascript", body: "" }),
      );

      if (chosenConsent) {
        await context.addInitScript(
          ([key, record]) => {
            // The blank page a tab opens with keeps no storage.
            if (location.protocol.startsWith("http")) localStorage.setItem(key, record);
          },
          [consentStorageKey, serializeConsent(chosenConsent)] as const,
        );
      }

      await runTest(undefined);
    },
    { auto: true },
  ],
  /**
   * A sheet whose cursors fail shows finished, as if nothing happened, so every test also fails on
   * a page error.
   */
  pageErrors: [
    async ({ page }, runTest) => {
      const errors: string[] = [];

      page.on("pageerror", (error) => errors.push(error.message));
      await runTest(undefined);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
