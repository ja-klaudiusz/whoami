import type { StepOptions } from "@/assembly/scenario";

/**
 * A point on the sheet, from its top left corner. A point on a line of text also carries the
 * line's height.
 */
export type Point = Readonly<{ x: number; y: number; height?: number }>;

/** A point at the edge of a glyph, with the height of its line. */
export type GlyphPoint = Point & Readonly<{ height: number }>;

/**
 * Puts the points of a picture, in the units of its view box, on the sheet: from where the picture
 * is and how large it is set. The view box starts at 0 0.
 */
export function placeOnSheet(picture: SVGSVGElement, origin: DOMRect) {
  const box = picture.getBoundingClientRect();
  const scale = box.width / Number(picture.getAttribute("viewBox")?.split(/[\s,]+/)[2]);

  return (x: number, y: number): Point => ({
    x: box.left - origin.left + x * scale,
    y: box.top - origin.top + y * scale,
  });
}

/** A step can be a part of an illustration too. */
export type StepElement = HTMLElement | SVGElement;

/** A step measured once per layout, with its box relative to the sheet. */
export type MeasuredStep = Readonly<{
  element: StepElement;
  /** The sheet's own box, in the coordinates of the page. */
  origin: DOMRect;
  left: number;
  top: number;
  width: number;
  height: number;
  /** The moment the task ends, in seconds. */
  end: number;
  options: StepOptions;
}>;

/** The frame a cursor draws around its step while it works. */
export type ActionFrame = Readonly<{
  /** The progress of the task at which the frame appears. From the start by default. */
  from?: number;
  /** How much of the step the frame covers, from 0 to 1, as the task progresses. */
  reach: (amount: number) => number;
  /** How much of the step's width the frame covers, when it differs from `reach`. */
  reachAcross?: (amount: number) => number;
  /** Whether the frame has a handle in the middle of each side too, as a box that transforms. */
  hasSideHandles?: boolean;
  /** How far the frame is from the step's place, in pixels, while it follows a step that moves. */
  shift?: (amount: number) => Point;
  /** How many degrees the frame is turned about its top left corner, with a step that turns. */
  turn?: (amount: number) => number;
  /** The text of the frame's size label, at the frame's size and the task's progress. */
  label: (width: number, height: number, amount: number) => string;
}>;

/**
 * The elements a visitor uses, which a cursor builds before they work and points at when it checks
 * them: links, buttons, labels with the inputs they name inside them, and the summaries that open
 * their panels.
 */
export const controlSelector = "a, button, label, summary";

/** The label of a frame that shows the size of what it frames, in whole pixels. */
export const sizeLabel = (width: number, height: number) => `${Math.round(width)} × ${Math.round(height)}`;

/** What one action does to a step, prepared for the current layout. */
export type PreparedAction = Readonly<{
  /** Where the cursor points as the task progresses from 0 to 1. */
  at: (amount: number) => Point;
  /**
   * Shows the state of the step at a moment of the cursor's clock, with the task's progress at
   * that moment.
   */
  render?: (moment: Readonly<{ time: number; amount: number }>) => void;
  /** The frame around the step, if the action draws one. */
  frame?: ActionFrame;
  /** Points along the lines of text, so a cursor stops at the last line in view. */
  lines?: readonly GlyphPoint[];
}>;

/** One kind of work a cursor does to a step. */
export type Action = Readonly<{
  /**
   * Whether the action brings its step into being, so a control on it stays disabled until the
   * action ends.
   */
  builds: boolean;
  /** Takes away the moves of an unfinished step, so that it is measured where it ends. */
  clear?: (element: StepElement) => void;
  prepare: (step: MeasuredStep) => PreparedAction;
}>;

/**
 * Sends the step `event` with the progress of its task as `detail`, once each time the progress
 * moves on.
 */
export function announce(element: StepElement, event: string): NonNullable<PreparedAction["render"]> {
  let sent: number | undefined;

  return ({ amount }) => {
    if (amount === sent) return;
    sent = amount;
    element.dispatchEvent(new CustomEvent(event, { detail: amount }));
  };
}
