/** The cursors a scenario can cast, each in its own color. */
export const cursorRoles = ["frontend", "design", "architecture", "ai", "qa"] as const;

export type CursorRole = (typeof cursorRoles)[number];

/** What a cursor can do to a step. The engine has one module for each. */
export type ActionName =
  | "draw"
  | "type"
  | "paste"
  | "wipe"
  | "tap"
  | "check"
  | "copy"
  | "recolor"
  | "measure"
  | "slide"
  | "trace"
  | "print"
  | "turn"
  | "feed"
  | "scan"
  | "stroke"
  | "pull"
  | "transform"
  | "overprint";

/**
 * A task ends at a given moment, or takes as long as its text needs at a pace, in seconds for each
 * character.
 */
type Duration = Readonly<{ end: number; pace?: undefined } | { end?: undefined; pace: number }>;

/** One step a cursor works on, in seconds from the moment the sheet appears. */
export type Task<Step extends string = string> = Duration &
  Readonly<{
    step: Step;
    action: ActionName;
    start: number;
    /** Skipped on narrow screens, where the step is hidden. */
    wideOnly?: boolean;
    /**
     * From this task on, the cursor does not run ahead of the cursor named here, whose work it
     * goes with, also while that one waits for a part of the sheet below the window. All such
     * tasks of a cursor name the same cursor, which keeps pace with no other; once it has left the
     * sheet, this cursor runs on its own.
     */
    keepsPaceWith?: CursorRole;
  }>;

type TaskOptions = Readonly<{ wideOnly?: boolean; keepsPaceWith?: CursorRole }>;

const task =
  (action: ActionName) =>
  <const Step extends string>(step: Step, start: number, end: number, options: TaskOptions = {}): Task<Step> => ({
    step,
    action,
    start,
    end,
    ...options,
  });

/** The cursor frames the step while it appears. */
export const draw = task("draw");

/**
 * The cursor types the text of the step, glyph by glyph, until a given moment or at a given pace.
 */
export function typeText<const Step extends string>(
  step: Step,
  start: number,
  end: number | Readonly<{ pace: number }>,
  options: TaskOptions = {},
): Task<Step> {
  const duration = typeof end === "number" ? { end } : { pace: end.pace };

  return { step, action: "type", start, ...duration, ...options };
}

/** The cursor carries the step in and puts it in its place. */
export const paste = task("paste");
/** The cursor sweeps over the step, which shows behind it. */
export const wipe = task("wipe");
/** The cursor taps the step, which gives way like a button. */
export const tap = task("tap");
/** The cursor checks a finished step. */
export const check = task("check");
/** The cursor frames a finished step and copies it. */
export const copy = task("copy");
/**
 * The cursor gives the step its new color. The step mixes its old and new color by `--recolor`: 0
 * is the old one, 1 the new one, and without it the step shows the new one.
 */
export const recolor = task("recolor");
/** The cursor frames a finished step with its size. */
export const measure = task("measure");
/**
 * The cursor pastes a copy of the step before it in the markup over that step, and slides the copy
 * to its place.
 */
export const slide = task("slide");
/**
 * The cursor goes along the path of the step, which is drawn behind it. The path has
 * `pathLength="1"`.
 */
export const trace = task("trace");
/** The cursor runs down the step, which comes out above it, as from a printer. */
export const print = task("print");
/**
 * The cursor drags across the step, which turns as it goes. The step turns itself on `turnEvent`.
 */
export const turn = task("turn");
/** The cursor pulls the step out of a slot above it, smoothly, as a printer feeds paper. */
export const feed = task("feed");
/**
 * The cursor passes the step, a line across its picture, over the picture and back to its place,
 * as a scanner does.
 */
export const scan = task("scan");
/**
 * The cursor draws the line of the step with a pen, slowing at each corner, and copies of the line
 * follow it.
 */
export const stroke = task("stroke");
/**
 * The cursor pulls a part of a picture along the path of the step, and the picture follows on
 * `pullEvent`.
 */
export const pull = task("pull");
/**
 * The cursor takes the step in a transform frame: it scales it up from its `transformFrom` by a
 * corner, turns it level, and stretches its lines to its width by the handle on its right side.
 * The step shows from the start, so its styles start it as `transformFrom` says, and its lines
 * have their own width until then. Make the step the scenario's `stretchLines` too, so its lines
 * stay fitted after the cursors.
 */
export const transform = task("transform");
/**
 * The cursor pastes a copy of the step a little off its place, by its `overprintOffset`, and drags
 * it into its place, as an ink plate is brought into register.
 */
export const overprint = task("overprint");
/**
 * The event a turned step gets, with how far through its turn it is, from 0 to 1, as its `detail`.
 */
export const turnEvent = "turn";
/**
 * The event a pulled step gets, with how far along its path the cursor is, from 0 to 1, as its
 * `detail`.
 */
export const pullEvent = "pull";

/** A cubic Bézier curve, as in CSS. */
export type Easing = readonly [number, number, number, number];

/** Starts briskly and settles slowly, like a hand placing a sheet. */
export const settle: Easing = [0.46, 0.02, 0.22, 1];

/** Exceptions for a single step. */
export type StepOptions<Step extends string = string> = Readonly<{
  /** Where the size label of the step's frame goes. Below the frame by default. */
  sizeLabel?: "above" | "none";
  /**
   * Whether a drawn step fades in as its frame closes. True by default; turn it off when an effect
   * shows the step.
   */
  fadeIn?: boolean;
  /** A check points at this corner instead of the bottom right one. */
  checkCorner?: "top-right";
  /**
   * The scale and the turn, in degrees, a transformed step starts from. Level and at its full size
   * by default.
   */
  transformFrom?: readonly [scale: number, degrees: number];
  /**
   * Where an overprinted copy of the step lands before it is dragged into place: off its place by
   * these parts of its width and height. A little below and right of it by default.
   */
  overprintOffset?: readonly [x: number, y: number];
  /** A control waits for this step to finish, instead of for its own frame. */
  enabledAfter?: NoInfer<Step>;
}>;

/** The elements of an effect: a step, elements inside a step, or elements anywhere in the sheet. */
type EffectTarget<Step extends string> = Readonly<
  { step: Step; selector?: string } | { step?: never; selector: string }
>;

/** Styles that follow the clock of one cursor, from keyframe to keyframe. */
export type Effect<Step extends string = string> = EffectTarget<Step> &
  Readonly<{
    by: CursorRole;
    /** The moments of the keyframes, in seconds. */
    at: readonly number[];
    /**
     * For each style property or custom property, its value at each moment: all numbers, or all
     * strings with units.
     */
    style: Readonly<Record<string, readonly number[] | readonly string[]>>;
    /** The easing of each stretch between two keyframes. Linear by default. */
    ease?: Easing;
  }>;

/** A window in a cursor's clock when its label moves, clear of the text worked on next to it. */
export type LabelRule = Readonly<{
  cursor: CursorRole;
  after?: number;
  before?: number;
  /**
   * Only while the cursor is further right than this many pixels from the left edge of the sheet.
   */
  rightOf?: number;
}>;

/**
 * What the cursors do to assemble one sheet, and when. Plain data, so a server component can hand
 * it to the client. Every sheet has a `paper` step: the sheet itself, which shows already when
 * motion is reduced.
 */
export type Scenario<Step extends string = string> = Readonly<{
  /** The steps of each cursor, which work side by side. */
  cursors: Readonly<Partial<Record<CursorRole, readonly Task<Step>[]>>>;
  steps?: Readonly<Partial<Record<Step, StepOptions<Step>>>>;
  effects?: readonly Effect<Step>[];
  labels?: Readonly<{
    flip?: readonly LabelRule[];
    above?: readonly LabelRule[];
    /**
     * While a cursor types, and while it leaves the sheet from a typed line near the bottom edge,
     * its label stays below the line, clear of the text that shows already.
     */
    belowTyping?: boolean;
  }>;
  /**
   * A step whose lines, each a span right inside it, stretch to its width, fitted again whenever
   * the layout changes. The engine sets the factor as the step's `--stretch`, and the sheet's
   * styles widen the lines by it, so copies of the lines inside the step widen with them.
   */
  stretchLines?: NoInfer<Step>;
}>;

/**
 * Checks a scenario and keeps the names of its steps, so the markup can only mark steps the
 * scenario knows. A step that only has options, and no task or effect, counts too.
 */
export function defineScenario<const Step extends string, const OptionStep extends string = never>(
  scenario: Scenario<Step> & Readonly<{ steps?: Readonly<Partial<Record<OptionStep, StepOptions<Step>>>> }>,
): Scenario<Step | OptionStep> {
  // The same object: its steps with options join the other steps, which TypeScript cannot follow
  // in a generic.
  return scenario as Scenario<Step | OptionStep>;
}

/** The cursors a scenario casts with their tasks, in the order of `cursorRoles`. */
export function scenarioCursors<Step extends string>(scenario: Scenario<Step>) {
  return cursorRoles.flatMap((role) => {
    const tasks = scenario.cursors[role];

    return tasks ? [[role, tasks] as const] : [];
  });
}

/** The attribute that marks an element as a step of a scenario. */
export type StepMarker = Readonly<{ "data-step": string }>;

/**
 * Returns the function that marks an element as a step of the scenario, and refuses steps the
 * scenario lacks.
 */
export function stepsOf<Step extends string>(scenario: Scenario<Step>) {
  const known = new Set<string>([
    ...scenarioCursors(scenario).flatMap(([, tasks]) => tasks.map((task) => task.step)),
    ...Object.keys(scenario.steps ?? {}),
    ...Object.values<StepOptions<Step> | undefined>(scenario.steps ?? {}).flatMap((options) =>
      options?.enabledAfter ? [options.enabledAfter] : [],
    ),
    ...(scenario.effects ?? []).flatMap((effect) => (effect.step ? [effect.step] : [])),
    ...(scenario.stretchLines ? [scenario.stretchLines] : []),
  ]);

  return (name: Step) => {
    if (!known.has(name)) throw new Error(`The scenario has no step ${name}`);

    return { "data-step": name };
  };
}
