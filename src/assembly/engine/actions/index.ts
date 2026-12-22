import type { Action } from "@/assembly/engine/actions/action";
import { checkAction } from "@/assembly/engine/actions/check";
import { drawAction } from "@/assembly/engine/actions/draw";
import { pasteAction } from "@/assembly/engine/actions/paste";
import { tapAction } from "@/assembly/engine/actions/tap";
import { typeAction } from "@/assembly/engine/actions/type";
import { wipeAction } from "@/assembly/engine/actions/wipe";
import type { ActionName } from "@/assembly/scenario";

/** Every action a scenario can name. A name without a module here does not compile. */
export const actions = {
  draw: drawAction,
  type: typeAction,
  paste: pasteAction,
  wipe: wipeAction,
  tap: tapAction,
  check: checkAction,
} satisfies Record<ActionName, Action>;
