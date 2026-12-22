// Cursors that assemble a sheet by a scenario. A sheet wraps its markup in `Assembly`, marks the elements
// its scenario works on, and brings no animation code of its own.
export { Assembly } from "@/assembly/Assembly";
export {
  check,
  cursorRoles,
  defineScenario,
  draw,
  paste,
  settle,
  stepsOf,
  tap,
  typeText,
  wipe,
  type CursorRole,
  type Scenario,
} from "@/assembly/scenario";
