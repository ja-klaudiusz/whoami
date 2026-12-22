import { draw, paste, settle, typeText, type CursorRole, type Scenario } from "@/assembly";

// What the cursors do alike on every sheet of a chapter. The paper, the navigation, and its link come at the same
// moments on every sheet; for the other steps each sheet decides when, and which cursor does it.

/** The steps every sheet of a chapter has. */
export type SheetStep =
  | "paper"
  | "folio"
  | "role"
  | "title"
  | "body"
  | "note"
  | "tools"
  | "tools-rule"
  | `tool-${number}`
  | "image"
  | "navigation"
  | "top-link";

/** Texts are typed at one speed on every sheet and in both languages, the role slower. In seconds per character. */
const textPace = 0.0265;
const rolePace = 0.0496;

export const paper = draw("paper", 0.24, 1.08);
export const navigation = draw("navigation", 9.22, 9.83);
/** Once the rail is drawn, the link back to the top is typed, and then its arrow rises. */
const linkTyped = 10.25;
export const topLink = typeText("top-link", 9.95, linkTyped);
export const folio = (start: number) => draw("folio", start, start + 0.51);
export const title = (start: number) => draw("title", start, start + 0.65);
export const image = (start: number) => draw("image", start, start + 0.7);
/**
 * The rule over the tools is pasted, and then each of the `count` tools, one after another, within 1.26 s. The
 * cursor lets go of each part 0.04 s before it picks up the next.
 */
export function tools(start: number, count: number) {
  const parts = ["tools-rule" as const, ...Array.from({ length: count }, (_, index) => `tool-${index + 1}` as const)];
  const slot = 1.26 / parts.length;
  return parts.map((part, index) => paste(part, start + index * slot, start + (index + 1) * slot - 0.04));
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

/** The inks on the rail print one after another as its frame passes over them, and the arrow of the link rises. */
export const navigationEffects = (by: CursorRole) =>
  [
    ...[0, 1, 2, 3].map((index) => ({
      by,
      step: "navigation" as const,
      selector: `[data-ink]:nth-child(${index + 1})`,
      at: [9.4 + index * 0.08, 9.56 + index * 0.08],
      style: { opacity: [0, 1], scale: [1.4, 1] },
      ease: settle,
    })),
    {
      by,
      step: "top-link" as const,
      selector: "svg",
      at: [linkTyped, linkTyped + 0.2],
      style: { opacity: [0, 1], translate: ["0px 5px", "0px 0px"] },
      ease: settle,
    },
  ] satisfies Scenario<SheetStep>["effects"];

export const sheetSteps = {
  paper: { sizeLabel: "none" },
  // The rail shows through its inks and its link.
  navigation: { fadeIn: false },
} as const satisfies Scenario["steps"];

/** The labels stay clear of the texts, and of the line that has just been typed. */
export const sheetLabels = {
  belowTyping: true,
  flip: [{ cursor: "architecture", after: 5.4, rightOf: 123 }],
  above: [{ cursor: "frontend" }, { cursor: "ai" }, { cursor: "qa", before: 8 }, { cursor: "architecture", after: 9 }],
} as const satisfies Scenario["labels"];
