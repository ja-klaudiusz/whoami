# Klaudiusz Marszałek · Portfolio

Source code of [k-marszalek.pl](https://k-marszalek.pl/): my portfolio and CV.

Next.js 16 (static export) · React 19 · TypeScript · Tailwind CSS 4 · next-intl · Framer Motion · Vitest · Playwright · Firebase Hosting

The plan, the rules, and the log of every step are in [docs/build-plan.md](docs/build-plan.md).

## Getting started

```bash
npm ci
git config core.hooksPath .githooks  # the hook that keeps branches deploy/<name> off this repository
npx playwright install  # the browsers for the build and the end-to-end tests
npm run dev             # http://localhost:3000
```

## Scripts

| Command                 | What it does                                                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`           | Development server                                                                                                                |
| `npm run build`         | Static site in `out/`, with a picture of every page for social networks and the CV as PDF                                         |
| `npm run build:linux`   | The build that is released, made on Linux in Docker, since a build on Windows breaks links ([why](#why-docker)). Needs `SITE_URL` |
| `npm run deploy`        | Build on Linux and deploy to Firebase Hosting, see [Deployment](#deployment)                                                      |
| `npm run check`         | Every check: format, types, lint, unit tests with coverage, build, end-to-end tests                                               |
| `npm run format`        | Format every file with Prettier                                                                                                   |
| `npm run format:check`  | Check the format                                                                                                                  |
| `npm run lint`          | ESLint, with no warnings allowed                                                                                                  |
| `npm run typecheck`     | Types of the routes, then TypeScript                                                                                              |
| `npm test`              | Unit tests                                                                                                                        |
| `npm run test:watch`    | Unit tests, again on every change                                                                                                 |
| `npm run test:coverage` | Unit tests with coverage, which must stay at 100%                                                                                 |
| `npm run test:e2e`      | End-to-end tests of the build in `out/`, in Chrome, Firefox, Safari, and on phones                                                |

The site describes itself at the address in `SITE_URL`, for example `SITE_URL=https://example.com npm run build`. Without it, the address is `http://localhost:3000`.

## Deployment

The site is hosted on [Firebase Hosting](https://firebase.google.com/docs/hosting) and deployed from a computer with Docker and a Firebase login that may deploy to the project in [`.firebaserc`](.firebaserc) (`npx firebase-tools login`). The repository holds no keys: a deploy uses the login of the computer it runs on.

```bash
npm run deploy                                    # build on Linux in Docker, then deploy where the branch says
npm run deploy -- --dry-run                       # the same, but only validate the deploy
SITE_URL=https://example.com npm run build:linux  # only the build on Linux, into `out/`
```

The branch decides where the site goes, and the address it is built for:

| Branch          | Address                          | Firebase site        |
| --------------- | -------------------------------- | -------------------- |
| `master`        | `https://k-marszalek.pl/`        | `k-marszalek`        |
| `deploy/<name>` | `https://<name>.k-marszalek.pl/` | `<name>-k-marszalek` |

Other branches do not deploy, and only a clean tree does, so what goes out is a commit. Branches `deploy/<name>` stay on the computer they are deployed from: the hook in [`.githooks/pre-push`](.githooks/pre-push) refuses to push them, or anything that holds their commits, to this public repository. A new `deploy/<name>` branch needs its site first, `npx firebase-tools hosting:sites:create <name>-k-marszalek`, and its subdomain connected to that site in the Firebase console.

### Why Docker

The site is released from a build on Linux. On Windows, Next.js 16.5 writes the prefetch files of route segments into nested folders, and a link can end on a blank page (see [`e2e/global-setup.ts`](e2e/global-setup.ts)). The [`Dockerfile`](Dockerfile) gives that build on any computer, with the Node the project needs and the Chromium that prints the CV after the build.

[`firebase.json`](firebase.json) caches the scripts and fonts in `/_next/static` for a year, since their names change with their content, and has the browser check every other file again, so a deploy shows at once.

## Lighthouse

And finally, a little self-promotion: 100 across the board. The cover paints in 0.4 s, and the main thread never blocks, animated cursors and all.

<p align="center"><img src="docs/images/lighthouse.png" alt="Lighthouse report of https://k-marszalek.pl/: 100 for performance, accessibility, best practices, and SEO; first and largest contentful paint 0.4 s, total blocking time 0 ms, cumulative layout shift 0, speed index 1.0 s"></p>
