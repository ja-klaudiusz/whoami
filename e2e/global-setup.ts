import { glob, rename, rm } from "node:fs/promises";
import { join, sep } from "node:path";

/**
 * Next.js 16.5 exports the prefetch files of route segments on Windows into nested folders, such
 * as `pl/__next.!KHBsKQ/pl/__PAGE__.txt`, while the client asks for
 * `pl/__next.!KHBsKQ.pl.__PAGE__.txt`: the export turns the slashes of the segment path into dots,
 * and Windows paths have backslashes. Without the file, a link to another page can end on a blank
 * page. The site is released from a build on Linux, which writes the names the client asks for, so
 * only the tests move the files of a build made on Windows to those names. Remove this file once
 * Next.js writes those names on Windows too.
 */
export default async function globalSetup() {
  if (process.platform !== "win32") return;

  const entries = await Array.fromAsync(glob("out/**/__next.*", { withFileTypes: true }));

  for (const folder of entries.filter((entry) => entry.isDirectory())) {
    const path = join(folder.parentPath, folder.name);

    for (const file of await Array.fromAsync(glob("**/*.txt", { cwd: path }))) {
      await rename(join(path, file), join(folder.parentPath, `${folder.name}.${file.replaceAll(sep, ".")}`));
    }

    await rm(path, { recursive: true });
  }
}
