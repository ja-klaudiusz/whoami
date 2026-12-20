# Build plan

The plan grows with the project. Only the stage in progress is described in detail. Later stages are added once we know enough about them.

## Status

- **Current stage:** 1, App skeleton
- **Next step:** branch `stage/01-scaffold`
- **Last updated:** 2026-12-20

## Stage 1: App skeleton

An empty app that builds to static files and is ready for the next layers.

- Next.js with the App Router and static export.
- Strict TypeScript.
- `@/…` import aliases.
- A minimal page, so the export has something to generate.

The stage is done when the build and the type check pass without errors and the export produces static HTML.

## Next

Direction, with no fixed order or split into stages:

- quality tooling, tests, and CI,
- design system,
- two language versions,
- CV content, interactions, and animations,
- SEO and performance,
- documentation and the first release.

## Rules

- Every step starts in this plan: set the next step under Status and add the planned change to the log of its stage. Then write the code and its tests, and commit the plan, the code, and the tests together.
- Conventional Commits, one logical change per commit.
- Every commit is green.
- Each stage is built on a `stage/NN-slug` branch and merged into `main` with `--no-ff`.

## Log

### Stage 0: Plan

- `docs: add build plan`

## Goal

A bilingual CV styled as offset printing proofs, where cursors assemble the sheets one by one as you scroll.

The site is static, readable without JavaScript, has a reading mode without animations, and works with the keyboard. Exemplary code, tests, accessibility, and performance.
