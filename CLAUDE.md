# Instructions for agents

Before any work, read `docs/build-plan.md`: it holds the current stage, the rules, and the log of commits.

- **Plan first:** after every commit, the next step starts by updating `docs/build-plan.md` (the next step and its entry in the stage log). Then the code and its tests, then the commit.
- **One stage at a time:** work on the `stage/NN-slug` branch. Each commit is one logical change with its tests and is green. Merges into `main`, tags, and pushes happen after the author accepts the stage.
- **Imports:** use the `@/…` aliases, never relative `../` paths.
- **Next.js:** read the relevant guide in `node_modules/next/dist/docs/` before writing framework code.
- **Agents:** before a commit, run `code-quality`.
