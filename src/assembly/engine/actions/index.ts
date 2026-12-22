import type { Action } from "@/assembly/engine/actions/action";
import { checkAction } from "@/assembly/engine/actions/check";
import { copyAction } from "@/assembly/engine/actions/copy";
import { drawAction } from "@/assembly/engine/actions/draw";
import { measureAction } from "@/assembly/engine/actions/measure";
import { pasteAction } from "@/assembly/engine/actions/paste";
import { recolorAction } from "@/assembly/engine/actions/recolor";
import { slideAction } from "@/assembly/engine/actions/slide";
import { tapAction } from "@/assembly/engine/actions/tap";
import { traceAction } from "@/assembly/engine/actions/trace";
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
  copy: copyAction,
  recolor: recolorAction,
  measure: measureAction,
  slide: slideAction,
  trace: traceAction,
} satisfies Record<ActionName, Action>;
