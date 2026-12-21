import type { Action } from "@/assembly/engine/actions/action";
import { checkAction } from "@/assembly/engine/actions/check";
import { drawAction } from "@/assembly/engine/actions/draw";
import { typeAction } from "@/assembly/engine/actions/type";
import type { ActionName } from "@/assembly/scenario";

/** Every action a scenario can name. A name without a module here does not compile. */
export const actions = { draw: drawAction, type: typeAction, check: checkAction } satisfies Record<ActionName, Action>;
