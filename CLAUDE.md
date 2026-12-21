# Instructions for agents

@AGENTS.md

Before any work, read `docs/build-plan.md`: it holds the current stage, the rules, and the log of commits.

- **Plan first:** after every commit, the next step starts by updating `docs/build-plan.md` (the next step and its entry in the stage log). Then the code and its tests, then the commit.
- **Imports:** use the `@/…` aliases, and `@tests/…` for test helpers, never relative `../` paths.
- **Agents:** before a commit, run `code-quality`. When the commit touches `src/assembly`, a scenario, or the steps of a sheet, also run `assembly-architecture`.
