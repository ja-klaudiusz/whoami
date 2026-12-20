# Build plan

The plan grows with the project. Only the stage in progress is described in detail. Later stages are added once we know enough about them.

## Status

- **Current stage:** 2, Foundations
- **Next step:** Framer Motion, loaded lazily
- **Last updated:** 2026-12-20

## Stage 1: App skeleton ✅

Next.js with static export, Tailwind CSS, ESLint, and the first tests.

## Stage 2: Foundations

Shared groundwork for the first section.

- Prettier with the Tailwind CSS plugin.
- Colors and fonts as theme tokens, fonts through `next/font`.
- English and Polish versions with next-intl, both exported as static pages.
- Framer Motion, loaded lazily.

The stage is done when both language versions export as static HTML with the theme applied, and the format, lint, type, and test checks pass.

## Next

Direction, with no fixed order or split into stages beyond the first item:

- the first section and its animations,
- quality tooling and CI,
- CV content, interactions, and animations,
- SEO and performance,
- documentation and the first release.

## Rules

- Every step starts in this plan: set the next step under Status and add the planned change to the log of its stage. Then write the code and its tests, and commit the plan, the code, and the tests together.
- Conventional Commits, one logical change per commit.
- Every commit is green.
- Features are built on their own branches and merged with `--no-ff`.

## Log

### Stage 0: Plan

- `Add the build plan with the first stage, editor and git settings, and agent instructions with a code-quality agent.`

### Stage 1: App skeleton

- `scaffold next.js app with static export`

### Stage 2: Foundations

- `chore: add prettier with the tailwind plugin`
- `feat(design): add color and font tokens`
- `feat(i18n): add english and polish versions`
- `feat(motion): load framer motion lazily`

## Goal

A bilingual CV styled as offset printing proofs, where cursors assemble the sheets one by one as you scroll.

The site is static, readable without JavaScript, has a reading mode without animations, and works with the keyboard. Exemplary code, tests, accessibility, and performance.
