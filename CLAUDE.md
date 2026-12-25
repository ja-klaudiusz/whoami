# Instructions for agents

@AGENTS.md

Before any work, read `docs/build-plan.md`: it holds the current stage, the rules, and the log of commits.

- **Plan first:** after every commit, the next step starts by updating `docs/build-plan.md` (the next step and its entry in the stage log). Then the code and its tests, then the commit.
- **Imports:** use the `@/…` aliases, and `@tests/…` for test helpers, never relative `../` paths.
- **Checks:**
  - **The change**, until it works as expected:
    1. `npx prettier --check` and `npx eslint --max-warnings 0` on the changed files, `npm run typecheck`, and all the unit tests with `npm test`.
    2. `code-quality`, and `assembly-architecture` when the change touches `src/assembly`, a scenario, or the steps of a sheet, side by side, given those results. Apply their fixes and repeat step 1.
  - **Before a long run** (`npm run check`, the end-to-end tests, a build to measure): stop what it does not need, such as the dev server and servers or runs left from earlier checks, and delete what it rebuilds: `.next`, `out`, `test-results`, `coverage`, `tsconfig.tsbuildinfo`, `node_modules/.vite` and `node_modules/.vitest-cache`.
  - **The commit:** `npm run check` once, unless the commit changes no code (see `commit-gate` for what is enough then): the build and the end-to-end tests of the whole site in every browser. If an end-to-end test fails, fix the cause and rerun only the failed tests with `npx playwright test --last-failed` until they pass, then `npm run check` again. Then `commit-gate` last, given the result of the full check.
  - **The branch:** before a feature branch is merged, `code-quality` on the whole branch (`git diff master...HEAD`), and `assembly-architecture` when it touches the assembly, for repeated solutions, the consistency of the architecture, and dead code; then `npm run check` on its final state.
- **Claude works, the author approves:** Claude installs, runs the checks and the build, and commits. Before each commit, show the author the files and the full message and wait for approval. Merges, tags, and pushes also wait for approval. Never amend or rewrite history.
- **Branches `deploy/<name>`** stay on this computer. Never push them or anything that contains their commits. `.githooks/pre-push` refuses such pushes; never bypass it (`--no-verify`) or change `core.hooksPath`.
- **Commits:** one logical change with its tests, green under its check, Conventional Commits. No `Co-Authored-By` or any other attribution trailer, ever.
- **Behavior:** once a feature is built and tested, what visitors see or do changes only when the author asks for it. Ideas that would change it go to the author first.
- **Texts and links:** every text and link comes from `src/messages/*.json`, even when it is the same in both languages. Every internal link is a `Link` from `next/link` with its path from `getPagePath` in `src/i18n/navigation.ts`.
- **Why, not papers:** explain a choice that follows official practice with a short comment linking the official docs, not with a separate document. Add no provider or abstraction before it is needed.
- **Working style:** official CLIs over hand-written setup, as few steps as possible, one command block at a time, short and factual reports. The author writes in their own language, and replies follow it; code, comments, docs, and commits are in English.
