import type { Page } from "@playwright/test";

import { test } from "./fixtures";

/** Opens the page in forced colors, or skips the test in a browser that cannot emulate them. */
export async function openInForcedColors(page: Page, path: string) {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto(path);

  test.skip(
    !(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)),
    "This browser does not emulate forced colors.",
  );
}

/** A system color, such as `CanvasText`, as this browser resolves it. */
export function resolveSystemColor(page: Page, systemColor: string) {
  return page.evaluate((color) => {
    const probe = document.body.appendChild(document.createElement("i"));

    probe.style.color = color;
    const resolved = getComputedStyle(probe).color;

    probe.remove();

    return resolved;
  }, systemColor);
}
