# Build plan

The plan grows with the project. Only the stage in progress is described in detail. Later stages are added once we know enough about them.

## Status

- **Current stage:** 1, App skeleton
- **Next step:** scaffold the app, static export, and the first tests
- **Last updated:** 2026-12-20

## Stage 1: App skeleton

An empty app that builds to static files and is ready for the next layers.

- Next.js: App Router, TypeScript, `src/`, Tailwind CSS, ESLint, `@/*` alias.
- Static export.
- A minimal page, so the export has something to generate.
- Vitest and Testing Library, with tests for the layout and the page.
- Node.js 24 LTS.

The stage is done when the build, the type check, and the tests pass without errors and the export produces static HTML.

## Next

Direction, with no fixed order or split into stages beyond the first item:

- the first section and its animations, on its own branch,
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
- The app skeleton goes straight to `master`. Features, starting with the first section, are built on their own branches and merged with `--no-ff`.

## Log

### Stage 0: Plan

- `Add the build plan with the first stage, editor and git settings, and agent instructions with a code-quality agent.`

### Stage 1: App skeleton

- `build: scaffold next.js app with static export`

## Goal

A bilingual CV styled as offset printing proofs, where cursors assemble the sheets one by one as you scroll.

The site is static, readable without JavaScript, has a reading mode without animations, and works with the keyboard. Exemplary code, tests, accessibility, and performance.
