# Build plan

The plan grows with the project. Only the stage in progress is described in detail. Later stages are added once we know enough about them.

## Status

- **Current stage:** 3, Cover
- **Next step:** merge the cover and plan the next stage
- **Last updated:** 2026-12-21

## Stage 1: App skeleton ✅

Next.js with static export, Tailwind CSS, ESLint, and the first tests.

## Stage 2: Foundations ✅

Prettier, color and font tokens, English and Polish versions, and Framer Motion.

## Stage 3: Cover ✅

The opening section, set as a printed proof.

- Header with the brand and the language switch.
- The cover sheet: role, name printed in overlapping inks, bio, actions, and the profile.
- Cursors that assemble the sheet on load, and a static sheet when motion is reduced.

The stage is done when both languages show the cover without JavaScript and the assembly runs on load.

## Next

Direction, with no fixed order:

- quality tooling and CI,
- CV content, interactions, and animations,
- one assembly engine for every sheet, where a sheet brings only its configuration and no code of its own,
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

### Stage 3: Cover

- `chore: add tailwind checks to eslint and the editor`
- `feat(cover): add the cover sheet`
- `fix(motion): report motion features that fail to load`
- `feat(cover): assemble the cover with cursors`
- `fix(design): render text sharply`
- `feat(design): set text in geist and geist mono`
- `feat(cover): revise the bio, role and profile texts`
- `docs: close the cover stage`

## Goal

A bilingual CV styled as offset printing proofs, where cursors assemble the sheets one by one as you scroll.

The site is static, readable without JavaScript, has a reading mode without animations, and works with the keyboard. Exemplary code, tests, accessibility, and performance.
