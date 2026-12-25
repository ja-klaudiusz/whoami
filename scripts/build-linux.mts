// Builds the site on Linux in Docker, the way it is deployed: `SITE_URL=… npm run build:linux`.
// Why Docker: on Windows, Next.js 16.5 exports the prefetch files of route segments into nested
// folders, where the client does not find them (see `e2e/global-setup.ts`), and the build should
// not depend on the Node and the browsers of the computer it runs on (see `Dockerfile`). The
// repository is mounted, so `out/` lands here, and so do the files git ignores, such as `.env*`.
// The modules and the cache of Next.js stay in volumes of their own: those of Linux differ from
// those of Windows, and each side keeps its own.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

import playwright from "@playwright/test/package.json" with { type: "json" };

const image = `k-marszalek-build:playwright-${playwright.version}`;

const volume = (name: string, target: string) => ["--mount", `type=volume,source=${name},target=${target}`];

export function buildOnLinux(siteUrl: string) {
  // The Dockerfile comes on its own, so no context is sent to Docker.
  execFileSync("docker", ["build", "--tag", image, "--build-arg", `PLAYWRIGHT_VERSION=${playwright.version}`, "-"], {
    input: readFileSync("Dockerfile"),
    stdio: ["pipe", "inherit", "inherit"],
  });
  execFileSync(
    "docker",
    [
      "run",
      "--rm",
      // An init process and the IPC of the host, so the Chromium that prints the CV is reaped
      // and has the shared memory it needs:
      // https://playwright.dev/docs/docker#recommended-docker-configuration
      "--init",
      "--ipc=host",
      "--mount",
      `type=bind,"source=${process.cwd()}",target=/app`,
      ...volume("k-marszalek-node-modules", "/app/node_modules"),
      ...volume("k-marszalek-next", "/app/.next"),
      ...volume("k-marszalek-npm-cache", "/root/.npm"),
      "--env",
      `SITE_URL=${siteUrl}`,
      image,
      "sh",
      "-c",
      "npm ci && npm run build",
    ],
    { stdio: "inherit" },
  );
}

if (import.meta.main) {
  const siteUrl = process.env.SITE_URL;

  if (!siteUrl) throw new Error("Set SITE_URL, the address the site is built for.");

  buildOnLinux(siteUrl);
}
