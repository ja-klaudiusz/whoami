// Cursors that assemble a sheet by a scenario. A sheet wraps its markup in `Assembly`, marks the elements
// its scenario works on, and brings no animation code of its own.
export { Assembly } from "@/assembly/Assembly";
export {
  check,
  copy,
  cursorRoles,
  defineScenario,
  draw,
  feed,
  measure,
  paste,
  print,
  recolor,
  scan,
  settle,
  slide,
  stepsOf,
  stroke,
  tap,
  trace,
  turn,
  turnEvent,
  typeText,
  wipe,
  type CursorRole,
  type Scenario,
  type StepMarker,
} from "@/assembly/scenario";
