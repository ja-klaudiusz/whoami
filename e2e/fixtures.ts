import { expect, test as base } from "@playwright/test";

/** A sheet whose cursors fail shows finished, as if nothing happened, so every test also fails on a page error. */
export const test = base.extend<{ pageErrors: void }>({
  pageErrors: [
    async ({ page }, runTest) => {
      const errors: string[] = [];

      page.on("pageerror", (error) => errors.push(error.message));
      await runTest();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
