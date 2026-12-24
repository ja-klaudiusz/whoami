// Prints the CV of every language to the PDF its page links to: `node scripts/cv-pdf.mts`, after
// the build. Fails when the content of the CV no longer fits its sheets.
import { glob, mkdir } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { dirname, join, sep } from "node:path";

import { chromium } from "@playwright/test";

import { startServer } from "./server.mts";

const sheetCount = 2;
// The size of an A4 page in CSS pixels. The PDF lays the page out at its width.
const pageWidth = (210 * 96) / 25.4;
const pageHeight = (297 * 96) / 25.4;

const files = await Array.fromAsync(glob("**/cv/index.html", { cwd: "out" }));

if (files.length === 0) throw new Error("There is no CV in out/.");

const server = await startServer(0);
const browser = await chromium.launch();
const context = await browser.newContext({
  baseURL: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
  // The CV prints as it is exported: nothing on it waits for its scripts.
  javaScriptEnabled: false,
  viewport: { width: Math.ceil(pageWidth), height: Math.ceil(pageHeight) },
});

for (const file of files) {
  const path = `/${file.replaceAll(sep, "/").replace(/index\.html$/, "")}`;
  const page = await context.newPage();

  await page.emulateMedia({ media: "print" });
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);

  const heights = await page
    .locator("[data-cv-page]")
    .evaluateAll((sheets) => sheets.map((sheet) => sheet.getBoundingClientRect().height));

  if (heights.length !== sheetCount || heights.some((height) => height > pageHeight))
    throw new Error(`The CV at ${path} no longer fits ${sheetCount} A4 sheets.`);

  const href = await page.locator("a[download]").getAttribute("href");

  if (!href?.endsWith(".pdf")) throw new Error(`The CV at ${path} does not link to its PDF.`);

  const pdf = join("out", new URL(href, page.url()).pathname);

  await mkdir(dirname(pdf), { recursive: true });
  // https://playwright.dev/docs/api/class-page#page-pdf
  await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true, tagged: true });
  await page.close();
  console.log(`Printed ${pdf}`);
}

await browser.close();
server.close();
