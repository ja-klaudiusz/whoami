import { glob, readFile } from "node:fs/promises";
import { join } from "node:path";

import { siteUrl } from "@/config/site";

import { expect, test } from "./fixtures";

/**
 * The addresses of the exported pages that search engines may show, as the pages themselves name
 * them.
 */
async function findPages() {
  const files = await Array.fromAsync(glob("**/index.html", { cwd: "out" }));
  const pages = await Promise.all(files.map((file) => readFile(join("out", file), "utf8")));

  return pages
    .filter((html) => !html.includes('<meta name="robots" content="noindex'))
    .map((html) => /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1]);
}

test("leads search engines to every page", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();

  expect(robots).toBe(`User-Agent: *\nAllow: /\nDisallow: /documents/\n\nSitemap: ${siteUrl.href}sitemap.xml\n`);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  const listed = [...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].map(([, address]) => address);

  expect(listed).not.toEqual([]);
  // Every route of the export ends with a slash, and the sitemap names the same address as the
  // page itself.
  for (const address of listed) expect(address).toMatch(/\/$/);
  expect(listed.toSorted()).toEqual((await findPages()).toSorted());
});
