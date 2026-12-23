import { check, draw, paste, typeText, type CursorRole, type Scenario } from "@/assembly";

// What the cursors do alike on every sheet of a chapter. The paper, the rail, and its inks come at
// the same moments on every sheet; for the link on the rail and the other steps each sheet decides
// when, and which cursor does it.

/** The parts of the line of tools, which a sheet with a panel of details has not. */
export type ToolStep = "tools-rule" | `tool-${number}` | `slash-${number}`;

/** The steps every sheet of a chapter has. */
export type SheetStep =
  | "paper"
  | "folio"
  | "role"
  | "title"
  | "body"
  | "note"
  | "tools"
  | ToolStep
  | "image"
  | "navigation"
  | `ink-${number}`
  | "rail-link";

/**
 * Texts are typed at one speed on every sheet and in both languages, the role slower. In seconds
 * per character.
 */
export const textPace = 0.0265;
const rolePace = 0.0496;

export const paper = draw("paper", 0.24, 1.08);
/**
 * The rail is drawn right after the paper, by a cursor that has nothing else to do then: on a
 * phone the rail is below the window, and the cursor waits for it there.
 */
export const navigation = draw("navigation", 1.12, 1.73);
const inksStart = 1.78;
const inkSlot = 0.45;

/**
 * Then the inks on the rail are pasted one after another. The cursor lets go of each 0.04 s before
 * the next.
 */
export const inks = [1, 2, 3, 4].map((ink) =>
  paste(`ink-${ink}` as const, inksStart + (ink - 1) * inkSlot, inksStart + ink * inkSlot - 0.04),
);
/**
 * The label of a button, and the text of the link on the rail, is typed once its frame is drawn.
 */
const labelTyped = 0.71;

/**
 * A cursor draws a button that leads out of the sheet, and types its label once its frame is
 * drawn.
 */
export const button = <const Link extends string, const Label extends string>(
  link: Link,
  label: Label,
  start: number,
) => [draw(link, start, start + 0.65), typeText(label, start + labelTyped, { pace: textPace })];
/**
 * As soon as a cursor is free, it draws the link on the rail, like a button of the cover, and
 * types its text.
 */
export const railLink = (start: number) => button("rail-link", "rail-link", start);
/**
 * A cursor checks a button or a link from `start` for `seconds`, once the cursor that typed its
 * text has moved away.
 */
export const checkButton = <const Step extends string>(step: Step, start: number, seconds = 0.45) =>
  check(step, start, start + seconds);
/** The check of the link on the rail stays long enough to be seen, at the edge of the sheet. */
const railLinkCheckTakes = 0.9;
/**
 * Another cursor checks the link on the rail this long after its arrow shows, with the end of its
 * text.
 */
const railLinkCheckAfter = 0.7;

/**
 * Then another cursor checks the link on the rail drawn from `linkStart`, whose text has `letters`
 * characters in the language where it is longer: the name of the next chapter, or the way back to
 * the top.
 */
export const railLinkCheck = (linkStart: number, letters: number) =>
  checkButton(
    "rail-link",
    Math.round((linkStart + labelTyped + letters * textPace + railLinkCheckAfter) * 100) / 100,
    railLinkCheckTakes,
  );
export const folio = (start: number) => draw("folio", start, start + 0.51);
export const title = (start: number) => draw("title", start, start + 0.65);
export const image = (start: number) => draw("image", start, start + 0.7);
/**
 * Each part of the line of tools is pasted as slowly as anything else, however many tools the line
 * has.
 */
const toolSlot = 0.65;

/**
 * The rule over the tools is pasted, and then each of the `count` tools, one after another. The
 * cursor lets go of each part 0.04 s before it picks up the next.
 */
export function tools(start: number, count: number) {
  const parts = ["tools-rule" as const, ...Array.from({ length: count }, (_, index) => `tool-${index + 1}` as const)];

  return parts.map((part, index) => paste(part, start + index * toolSlot, start + (index + 1) * toolSlot - 0.04));
}

/**
 * Another cursor pastes the slashes between the `count` tools that `toolsBy` pastes from `start`:
 * each one from halfway through the tool before it, so the line still comes in the order it is
 * read. It keeps pace with that cursor, also when the other waits for a part of the sheet below
 * the window.
 */
export function slashes(start: number, count: number, toolsBy: CursorRole) {
  return Array.from({ length: count - 1 }, (_, index) =>
    paste(`slash-${index + 2}`, start + (index + 1.5) * toolSlot, start + (index + 2.5) * toolSlot - 0.04, {
      keepsPaceWith: toolsBy,
    }),
  );
}

export const role = (start: number) => typeText("role", start, { pace: rolePace });
export const body = (start: number) => typeText("body", start, { pace: textPace });
export const note = (start: number) => typeText("note", start, { pace: textPace });

/** The inks of the title settle into register while it is drawn. */
export const titleRegister = (start: number) => ({
  step: "title" as const,
  at: [start, start + 0.65],
  style: { "--shift": ["0.057em", "0.012em"] },
});

export const sheetSteps = {
  paper: { sizeLabel: "none" },
  // The rail shows through its inks and its link.
  navigation: { fadeIn: false },
  // The rail is at the bottom of the sheet, so the size of its link is shown above it.
  // Its text shows as it is typed.
  "rail-link": { sizeLabel: "above", fadeIn: false },
  // Every sheet marks its line of tools, or the bar of its panel of details, also where no cursor
  // works on it as a whole.
  tools: {},
} as const satisfies Scenario["steps"];

/** The labels stay clear of the texts, and of the line that has just been typed. */
export const sheetLabels = {
  belowTyping: true,
  flip: [{ cursor: "architecture", after: 5.4, rightOf: 123 }],
  above: [{ cursor: "frontend" }, { cursor: "ai" }, { cursor: "qa", before: 8 }, { cursor: "architecture", after: 9 }],
} as const satisfies Scenario["labels"];
