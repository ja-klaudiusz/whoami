import { sizeLabel, type Action } from "@/assembly/engine/actions/action";

/**
 * The cursor points at the bottom right corner of a finished step and frames all of it with its
 * size.
 */
export const measureAction: Action = {
  builds: false,
  prepare: ({ left, top, width, height }) => ({
    at: () => ({ x: left + width, y: top + height }),
    frame: { reach: () => 1, label: sizeLabel },
  }),
};
