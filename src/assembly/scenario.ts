/** The cursors a scenario can cast, each in its own color. */
export const cursorRoles = ["frontend", "design", "architecture", "ai", "qa"] as const;

export type CursorRole = (typeof cursorRoles)[number];

/** What a cursor can do to a step. The engine has one module for each. */
export type ActionName = "draw" | "type" | "paste" | "wipe" | "tap" | "check";

/** A task ends at a given moment, or takes as long as its text needs at a pace, in seconds for each character. */
type Duration = Readonly<{ end: number; pace?: undefined } | { end?: undefined; pace: number }>;

/** One step a cursor works on, in seconds from the moment the sheet appears. */
export type Task<Step extends string = string> = Duration &
  Readonly<{
    step: Step;
    action: ActionName;
    start: number;
    /** Skipped on narrow screens, where the step is hidden. */
    wideOnly?: boolean;
  }>;

type TaskOptions = Readonly<{ wideOnly?: boolean }>;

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
/** The cursor types the text of the step, glyph by glyph, until a given moment or at a given pace. */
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

/** A cubic Bézier curve, as in CSS. */
export type Easing = readonly [number, number, number, number];

/** Starts briskly and settles slowly, like a hand placing a sheet. */
export const settle: Easing = [0.46, 0.02, 0.22, 1];

/** Exceptions for a single step. */
export type StepOptions<Step extends string = string> = Readonly<{
  /** Where the size label of the step's frame goes. Below the frame by default. */
  sizeLabel?: "above" | "none";
  /** Whether a drawn step fades in as its frame closes. True by default; turn it off when an effect shows the step. */
  fadeIn?: boolean;
  /** A check points at this corner instead of the bottom right one. */
  checkCorner?: "top-right";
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
    /** For each style property or custom property, its value at each moment: all numbers, or all strings with units. */
    style: Readonly<Record<string, readonly number[] | readonly string[]>>;
    /** The easing of each stretch between two keyframes. Linear by default. */
    ease?: Easing;
  }>;

/** A window in a cursor's clock when its label moves, clear of the text worked on next to it. */
export type LabelRule = Readonly<{
  cursor: CursorRole;
  after?: number;
  before?: number;
  /** Only while the cursor is further right than this many pixels from the left edge of the sheet. */
  rightOf?: number;
}>;

/**
 * What the cursors do to assemble one sheet, and when. Plain data, so a server component can hand it to the client.
 * Every sheet has a `paper` step: the sheet itself, which shows already when motion is reduced.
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
     * While a cursor types, and while it leaves the sheet from a typed line near the bottom edge, its label stays
     * below the line, clear of the text that shows already.
     */
    belowTyping?: boolean;
  }>;
  /** A step whose lines stretch to its width, fitted again whenever the layout changes. */
  stretchLines?: NoInfer<Step>;
}>;

/** Checks a scenario and keeps the names of its steps, so the markup can only mark steps the scenario knows. */
export function defineScenario<const Step extends string>(scenario: Scenario<Step>): Scenario<Step> {
  return scenario;
}

/** The cursors a scenario casts with their tasks, in the order of `cursorRoles`. */
export function scenarioCursors<Step extends string>(scenario: Scenario<Step>) {
  return cursorRoles.flatMap((role) => {
    const tasks = scenario.cursors[role];
    return tasks ? [[role, tasks] as const] : [];
  });
}

/** Returns the function that marks an element as a step of the scenario, and refuses steps the scenario lacks. */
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
