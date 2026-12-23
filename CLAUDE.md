# Instructions for agents

@AGENTS.md

Before any work, read `docs/build-plan.md`: it holds the current stage, the rules, and the log of commits.

- **Plan first:** after every commit, the next step starts by updating `docs/build-plan.md` (the next step and its entry in the stage log). Then the code and its tests, then the commit.
- **Imports:** use the `@/…` aliases, and `@tests/…` for test helpers, never relative `../` paths.
- **Agents:** before a commit, run `code-quality` and `commit-gate`. When the commit touches `src/assembly`, a scenario, or the steps of a sheet, also run `assembly-architecture`.
- **Claude works, the author approves:** Claude installs, runs the checks and the build, and commits. Before each commit, show the author the files and the full message and wait for approval. Merges, tags, and pushes also wait for approval. Never amend or rewrite history.
- **Commits:** one logical change with its tests, green under `npm run check`, Conventional Commits. No `Co-Authored-By` or any other attribution trailer, ever.
- **Behavior:** once a feature is built and tested, what visitors see or do changes only when the author asks for it. Ideas that would change it go to the author first.
- **Texts and links:** every text and link comes from `src/messages/*.json`, even when it is the same in both languages. Every internal link is a `Link` from `next/link` with its path from `getPagePath` in `src/i18n/navigation.ts`.
- **Why, not papers:** explain a choice that follows official practice with a short comment linking the official docs, not with a separate document. Add no provider or abstraction before it is needed.
- **Working style:** official CLIs over hand-written setup, as few steps as possible, one command block at a time, short and factual reports. The author writes in their own language, and replies follow it; code, comments, docs, and commits are in English.
