// Pictures every exported page for social networks: `node scripts/social-images.mts`, after the
// build.
import { glob, readFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { join, sep } from "node:path";

import { chromium } from "@playwright/test";

import { startServer } from "./server.mts";

const image = { width: 1200, height: 630 };
// The page is laid out for a wider window than the picture, so that the whole sheet fits, and
// scaled down.
const windowWidth = 1440;
const scale = image.width / windowWidth;

const server = await startServer(0);
const browser = await chromium.launch();
const context = await browser.newContext({
  baseURL: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
  viewport: { width: windowWidth, height: image.height / scale },
  deviceScaleFactor: scale,
  // The finished sheet, without the cursors that assemble it.
  reducedMotion: "reduce",
});

async function takePicture(path: string, picture: string) {
  const page = await context.newPage();

  await page.goto(path);
  // The scripts finish a sheet, for example by stretching the name to its column.
  await page.waitForFunction(() =>
    [...document.querySelectorAll<HTMLElement>("[data-assembly]")].every((sheet) => sheet.dataset.ready === "true"),
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join("out", picture) });
  await page.close();
}

const files = await Array.fromAsync(glob("**/index.html", { cwd: "out" }));

if (files.length === 0) throw new Error("There are no pages in out/.");

for (const file of files) {
  // Social networks read the page as it is exported, without running its scripts.
  const html = await readFile(join("out", file), "utf8");

  // Pages hidden from search engines, such as the not found page, are not shared either.
  if (html.includes('<meta name="robots" content="noindex')) continue;

  const path = `/${file.replaceAll(sep, "/").replace(/index\.html$/, "")}`;
  const picture = `${path}opengraph-image.png`;
  const address = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1];

  if (!address || new URL(address).pathname !== picture)
    throw new Error(`${path} does not name its picture, ${picture}.`);

  await takePicture(path, picture);
  console.log(`Pictured ${path}`);
}

await browser.close();
server.close();
