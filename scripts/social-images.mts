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
const baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
const browser = await chromium.launch();
const context = await browser.newContext({
  baseURL,
  viewport: { width: windowWidth, height: image.height / scale },
  deviceScaleFactor: scale,
  // The finished sheet, without the cursors that assemble it.
  reducedMotion: "reduce",
});

// The card that asks for consent waits for a visitor, never in a picture.
const withoutPopovers = "[popover] { display: none !important; }";

async function takePicture(path: string, picture: string) {
  const page = await context.newPage();

  await page.goto(path);
  await page.addStyleTag({ content: withoutPopovers });
  // The scripts finish a sheet, for example by stretching the name to its column.
  await page.waitForFunction(() =>
    [...document.querySelectorAll<HTMLElement>("[data-assembly]")].every((sheet) => sheet.dataset.ready === "true"),
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join("out", picture) });
  await page.close();
}

// The CV is pictured by the head and the foot of its first sheet, without the sections between
// them, on the desk around the marks of the print, and without the buttons above it.
const cvSummary = `
  main > :first-child { visibility: hidden; }
  [data-cv-page] { min-height: 0; }
  [data-cv-page] section, [data-cv-page] ~ [data-cv-page] { display: none; }
  [data-cv-page] > :last-child { margin-top: 28px; }
`;
// The desk above and below the sheet, wide enough for the marks.
const cvMargin = 32;

async function takeCvPicture(path: string, picture: string) {
  async function open(deviceScaleFactor: number) {
    const page = await browser.newPage({
      baseURL,
      viewport: { width: windowWidth, height: image.height },
      deviceScaleFactor,
    });

    await page.goto(path);
    await page.addStyleTag({ content: cvSummary });
    await page.addStyleTag({ content: withoutPopovers });
    await page.evaluate(() => document.fonts.ready);
    const sheet = await page.locator("[data-cv-page]").first().boundingBox();

    if (!sheet) throw new Error(`${path} shows no sheet of the CV.`);

    const height = sheet.height + cvMargin * 2;
    const width = (height * image.width) / image.height;
    const clip = { x: sheet.x + (sheet.width - width) / 2, y: sheet.y - cvMargin, width, height };

    return { page, clip };
  }

  // Measured first, then pictured at the scale that turns the measured box into the picture.
  const measured = await open(1);

  await measured.page.close();
  const { page, clip } = await open(image.width / measured.clip.width);

  await page.screenshot({ path: join("out", picture), clip, fullPage: true });
  await page.close();
}

const files = await Array.fromAsync(glob("**/index.html", { cwd: "out" }));

if (files.length === 0) throw new Error("There are no pages in out/.");

for (const file of files) {
  // Social networks read the page as it is exported, without running its scripts.
  const html = await readFile(join("out", file), "utf8");

  const path = `/${file.replaceAll(sep, "/").replace(/index\.html$/, "")}`;
  const picture = `${path}opengraph-image.png`;
  const address = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1];

  // A page hidden from search engines, such as the not found page, is not shared, unless it names
  // a picture to share, as the CV does for those it is sent to.
  if (!address && html.includes('<meta name="robots" content="noindex')) continue;

  if (!address || new URL(address).pathname !== picture)
    throw new Error(`${path} does not name its picture, ${picture}.`);

  // The sheets of the CV carry the attribute; every page names it in a class of its body too.
  await (html.includes('data-cv-page=""') ? takeCvPicture(path, picture) : takePicture(path, picture));
  console.log(`Pictured ${path}`);
}

await browser.close();
server.close();
