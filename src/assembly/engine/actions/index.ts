import type { Action } from "@/assembly/engine/actions/action";
import { checkAction } from "@/assembly/engine/actions/check";
import { copyAction } from "@/assembly/engine/actions/copy";
import { drawAction } from "@/assembly/engine/actions/draw";
import { feedAction } from "@/assembly/engine/actions/feed";
import { measureAction } from "@/assembly/engine/actions/measure";
import { overprintAction } from "@/assembly/engine/actions/overprint";
import { pasteAction } from "@/assembly/engine/actions/paste";
import { printAction } from "@/assembly/engine/actions/print";
import { pullAction } from "@/assembly/engine/actions/pull";
import { recolorAction } from "@/assembly/engine/actions/recolor";
import { scanAction } from "@/assembly/engine/actions/scan";
import { slideAction } from "@/assembly/engine/actions/slide";
import { strokeAction } from "@/assembly/engine/actions/stroke";
import { tapAction } from "@/assembly/engine/actions/tap";
import { traceAction } from "@/assembly/engine/actions/trace";
import { transformAction } from "@/assembly/engine/actions/transform";
import { turnAction } from "@/assembly/engine/actions/turn";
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
  print: printAction,
  turn: turnAction,
  feed: feedAction,
  scan: scanAction,
  stroke: strokeAction,
  pull: pullAction,
  transform: transformAction,
  overprint: overprintAction,
} satisfies Record<ActionName, Action>;
