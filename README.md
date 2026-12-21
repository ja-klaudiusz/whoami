# Klaudiusz Marszałek · Portfolio

My CV as a website, in English and Polish. Work in progress: see [docs/build-plan.md](docs/build-plan.md) for where things stand.

## Commands

```bash
npm install
npx playwright install # browsers for the build and the end-to-end tests, once
npm run dev            # development server
npm run build          # static site in `out/`, with a picture of every page for social networks
npm run check          # every check: format, lint, types, unit tests, build, end-to-end tests
```

The site describes itself at the address in the environment variable `SITE_URL`, for example `SITE_URL=https://example.com npm run check`. Without it, the address is `http://localhost:3000`.
