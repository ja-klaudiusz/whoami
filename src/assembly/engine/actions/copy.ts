import type { Action } from "@/assembly/engine/actions/action";

/**
 * The cursor points at the top right corner of a finished step and frames all of it as it copies
 * it.
 */
export const copyAction: Action = {
  builds: false,
  prepare: ({ left, top, width }) => ({
    at: () => ({ x: left + width, y: top }),
    frame: { reach: () => 1, label: () => "⌘ C" },
  }),
};
