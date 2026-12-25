// Builds the site on Linux and deploys it to Firebase Hosting, where its branch says:
// `npm run deploy`, or `npm run deploy -- --dry-run` to build and validate without deploying. The
// site is chosen in a copy of `firebase.json` next to it, which git ignores, so the file names no
// site: https://firebase.google.com/docs/hosting/multisites
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";

import { buildOnLinux } from "./build-linux.mts";
import { getDeployTarget } from "./deploy-target.mts";

type FirebaseConfig = Readonly<{ hosting: object }>;
type FirebaseProjects = Readonly<{ projects: Readonly<{ default: string }> }>;

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();

const npm = process.env.npm_execpath;

if (!npm) throw new Error("Run it as `npm run deploy`.");

const branch = git("rev-parse", "--abbrev-ref", "HEAD");
const target = getDeployTarget(branch);

if (git("status", "--porcelain")) throw new Error("Commit the changes first: only a commit deploys.");

buildOnLinux(target.url);

const config = JSON.parse(readFileSync("firebase.json", "utf8")) as FirebaseConfig;
const project = (JSON.parse(readFileSync(".firebaserc", "utf8")) as FirebaseProjects).projects.default;
const configPath = "firebase.deploy.json";

try {
  writeFileSync(configPath, JSON.stringify({ hosting: { ...config.hosting, site: target.site } }));

  const args = [
    "deploy",
    "--only",
    "hosting",
    "--project",
    project,
    "--config",
    configPath,
    "--message",
    `${branch} ${git("rev-parse", "--short", "HEAD")}`,
    ...(process.argv.includes("--dry-run") ? ["--dry-run"] : []),
  ];

  // npm runs the CLI it was started from, with no shell to quote for. The CLI deploys with the
  // login of this machine, so its version is pinned.
  execFileSync(process.execPath, [npm, "exec", "--yes", "--package=firebase-tools@16.0.1", "--", "firebase", ...args], {
    stdio: "inherit",
  });
} finally {
  rmSync(configPath, { force: true });
}
