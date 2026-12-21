import { cubicBezier, transform } from "framer-motion";

import { advance, blend, ease, progress, visibleUntil } from "@/assembly/engine/clock";
import {
  scenarioCursors,
  type CursorRole,
  type Effect,
  type LabelRule,
  type Scenario,
  type StepOptions,
  type Task,
} from "@/assembly/scenario";

type Point = Readonly<{ x: number; y: number; height?: number }>;

// The scene draws only on the markup its scenario was written for, so a missing part is a bug that should name itself.
function findElement<T extends Element = HTMLElement>(parent: ParentNode, selector: string): T {
  const element = parent.querySelector<T>(selector);
  if (!element) throw new Error(`The sheet has no element matching ${selector}`);
  return element;
}

const stepSelector = (name: string) => `[data-step="${name}"]`;

/** Stretches the lines of the scenario's stretched step to the step's width. */
export function stretchLines(root: HTMLElement, scenario: Scenario) {
  if (!scenario.stretchLines) return;
  const element = findElement(root, stepSelector(scenario.stretchLines));
  const lines = [...element.querySelectorAll<HTMLElement>(":scope > span")];
  for (const line of lines) line.style.transform = "none";
  const widest = Math.max(...lines.map((line) => line.getBoundingClientRect().width));
  for (const line of lines) line.style.transform = `scaleX(${element.clientWidth / widest})`;
}

// The right edge of every character, so a typing cursor can stop on a real glyph.
function glyphPoints(element: HTMLElement, origin: DOMRect): Point[] {
  const text = element.firstChild;
  if (!(text instanceof Text)) throw new Error(`A typed step must hold plain text: ${element.dataset.step}`);
  const range = document.createRange();
  const points: Point[] = [];
  for (let index = 0; index < text.length; index++) {
    range.setStart(text, index);
    range.setEnd(text, index + 1);
    const { left, right, top, height } = range.getBoundingClientRect();
    if (index === 0) points.push({ x: left - origin.left, y: top - origin.top, height });
    points.push({ x: right - origin.left, y: top - origin.top, height });
  }
  return points;
}

function measureJob(task: Task, element: HTMLElement, origin: DOMRect, options: StepOptions) {
  const rect = element.getBoundingClientRect();
  const left = rect.x - origin.x;
  const top = rect.y - origin.y;
  const { width, height } = rect;
  const lines = task.action === "type" ? glyphPoints(element, origin) : undefined;
  const isInteractive = element.matches("a, button");
  // A control cannot be used until it has been drawn.
  if (task.action !== "check" && isInteractive) element.inert = true;

  function at(amount: number): Point {
    if (lines) return lines[Math.floor(amount * (lines.length - 1))];
    if (task.action === "check" && options.checkCorner === "top-right") return { x: left + width, y: top };
    const reach = task.action === "check" ? 1 : ease(amount);
    return { x: left + width * reach, y: top + height * reach };
  }

  // Controls that wait for this step to finish.
  const enables: HTMLElement[] = [];
  return { ...task, element, options, left, top, width, height, lines, isInteractive, enables, at };
}

// Each style of an effect, interpolated between its keyframes by Framer Motion.
function prepareEffect(root: HTMLElement, effect: Effect) {
  const scope = effect.step ? findElement(root, stepSelector(effect.step)) : root;
  // The cursors are not part of the sheet, so no effect reaches them.
  const elements = effect.selector
    ? [...scope.querySelectorAll<HTMLElement | SVGElement>(effect.selector)].filter(
        (element) => !element.closest("[data-cursor]"),
      )
    : [scope];
  if (!elements.length) throw new Error(`The sheet has no element matching ${effect.selector} for an effect`);
  const options = effect.ease ? { ease: cubicBezier(...effect.ease) } : {};
  const styles = Object.entries(effect.style).map(([property, values]) => {
    if (values.length !== effect.at.length) throw new Error(`The effect on ${property} needs a value for each moment`);
    return { property, valueAt: transform([...effect.at], [...values], options) };
  });
  return { elements, styles };
}

function matchesRule(rules: readonly LabelRule[] | undefined, cursor: CursorRole, time: number, x: number) {
  return (rules ?? []).some(
    (rule) =>
      rule.cursor === cursor &&
      (rule.after === undefined || time > rule.after) &&
      (rule.before === undefined || time < rule.before) &&
      (rule.rightOf === undefined || x > rule.rightOf),
  );
}

// The same screens as the `compact` variant in `globals.css`.
const compactQuery = "(max-width: 850px)";

/**
 * Measures a sheet once and then draws it frame by frame, straight on the DOM, so that
 * React does not have to render anything while the cursors work.
 * `times` holds the clock of each cursor and survives a new scene after a layout change.
 */
export function createScene(root: HTMLElement, scenario: Scenario, times: number[]) {
  const isCompact = matchMedia(compactQuery).matches;
  findElement(root, stepSelector("paper"));
  stretchLines(root, scenario);

  const origin = root.getBoundingClientRect();
  const stepOptions = (name: string): StepOptions => scenario.steps?.[name] ?? {};
  const cursors = scenarioCursors(scenario);
  const castRoles = new Set(cursors.map(([role]) => role));
  const rules = [...(scenario.labels?.flip ?? []), ...(scenario.labels?.above ?? [])];
  for (const role of [...(scenario.effects ?? []).map((effect) => effect.by), ...rules.map((rule) => rule.cursor)]) {
    if (!castRoles.has(role)) throw new Error(`The scenario has no ${role} cursor`);
  }
  for (const [role, tasks] of cursors) {
    if (!tasks.length) throw new Error(`The ${role} cursor has no tasks`);
  }
  const allTasks = cursors.flatMap(([, tasks]) => tasks);
  for (const [name, options] of Object.entries<StepOptions | undefined>(scenario.steps ?? {})) {
    const { enabledAfter } = options ?? {};
    if (!enabledAfter) continue;
    const blocker = allTasks.find((task) => task.step === enabledAfter && task.action !== "check");
    if (!blocker) throw new Error(`The scenario has no step ${enabledAfter} to enable ${name} after`);
    if (blocker.wideOnly) throw new Error(`${name} cannot wait for ${enabledAfter}, which narrow screens skip`);
  }

  const tracks = cursors.map(([role, tasks]) => {
    const cursor = findElement(root, `[data-cursor="${role}"]`);
    const frame = findElement(cursor, "[data-frame]");
    return {
      role,
      jobs: tasks
        .filter((task) => !(isCompact && task.wideOnly))
        .map((task) => measureJob(task, findElement(root, stepSelector(task.step)), origin, stepOptions(task.step))),
      effects: (scenario.effects ?? [])
        .filter((effect) => effect.by === role)
        .map((effect) => prepareEffect(root, effect)),
      pointer: findElement(cursor, "[data-pointer]"),
      frame,
      size: findElement(frame, "[data-size]"),
      lastTime: -1,
      limit: 0,
    };
  });

  // A control that waits for another step is enabled by the cursor that does that step.
  const allJobs = tracks.flatMap((track) => track.jobs);
  for (const job of allJobs) {
    const { enabledAfter } = job.options;
    if (!enabledAfter || job.action === "check") continue;
    if (!job.isInteractive) throw new Error(`Only a control can wait for another step: ${job.step}`);
    allJobs.find((other) => other.step === enabledAfter && other.action !== "check")?.enables.push(job.element);
  }

  // Each cursor stops where the visible part of the sheet ends.
  function setViewport(bottom: number) {
    for (const track of tracks) track.limit = visibleUntil(track.jobs, bottom);
  }

  /** Moves every cursor by `seconds`, or to the end with `complete`. Returns whether any cursor still runs. */
  function tick(seconds: number, complete = false) {
    let isRunning = false;
    tracks.forEach((track, index) => {
      const { role, jobs, effects, frame, pointer, size } = track;
      // A cursor whose steps are all skipped on this screen stays away.
      if (!jobs.length) return;
      const first = jobs[0];
      const last = jobs[jobs.length - 1];
      const exit = last.end + 0.51;
      const time = complete ? exit : advance(times[index], track.limit, seconds);
      times[index] = time;
      if (time < track.limit) isRunning = true;
      if (time === track.lastTime) {
        // A cursor stopped by the viewport between two frames leaves the sheet.
        if (time >= track.limit) {
          frame.style.display = "none";
          pointer.style.display = "none";
        }
        return;
      }
      track.lastTime = time;
      for (const { elements, styles } of effects) {
        for (const { property, valueAt } of styles) {
          const value = String(valueAt(time));
          for (const element of elements) element.style.setProperty(property, value);
        }
      }

      let previous: Point = { x: origin.width * (index % 2 ? 0.83 : 0.13), y: first.top - 54 };
      let depart = Math.max(0, first.start - 0.52);
      const isVisible = time >= depart && time < exit && time < track.limit;
      let position: Point | undefined;
      let hasFrame = false;
      let idleOpacity = 1;

      for (const job of jobs) {
        const { start, end, element, action, options, left, top, width, height, at } = job;
        const amount = progress(time, start, end);
        const point = at(amount);
        if (job.isInteractive && action !== "check" && !options.enabledAfter) element.inert = amount < 1;
        for (const control of job.enables) control.inert = amount < 1;
        if (action === "type") {
          const x = point.x - left;
          const y = point.y - top;
          const bottom = y + (point.height ?? 0) + 1;
          element.style.clipPath =
            amount === 1
              ? "none"
              : amount === 0
                ? "inset(100%)"
                : `polygon(-2px -2px,102% -2px,102% ${y}px,${x}px ${y}px,${x}px ${bottom}px,-2px ${bottom}px)`;
        } else if (action === "draw" && options.fadeIn !== false) {
          element.style.opacity = String(progress(time, end - 0.1, end + 0.12));
        }
        if (!isVisible) continue;
        if (!position && time < start) {
          const target = at(0);
          // Between distant steps the cursor fades out and waits, so it does not cross other labels.
          const isIdle = start - depart > 0.73 && depart > 0;
          if (isIdle) {
            idleOpacity = 1 - progress(time, depart, depart + 0.18) + progress(time, start - 0.34, start - 0.09);
          }
          const travel = ease(progress(time, isIdle ? start - 0.38 : depart, start));
          position = {
            x: blend(previous.x, target.x, travel),
            y: blend(previous.y, target.y, travel) - Math.sin(travel * Math.PI) * (isCompact ? 14 : 35),
          };
        }
        if (time >= start && time <= end) position = point;
        if (action !== "type" && time >= start && time < end + 0.16) {
          hasFrame = true;
          const reach = action === "draw" ? ease(amount) : 1;
          const frameWidth = width * reach;
          const frameHeight = height * reach;
          const frameOpacity = 1 - progress(time, end, end + 0.16);
          frame.style.cssText =
            `display:block;transform:translate(${left}px,${top}px);` +
            `width:${frameWidth}px;height:${frameHeight}px;opacity:${frameOpacity}`;
          size.dataset.label = action === "check" ? "✓ OK" : `${Math.round(frameWidth)} × ${Math.round(frameHeight)}`;
          size.style.display = options.sizeLabel === "none" ? "none" : "block";
          const isSizeAbove = options.sizeLabel === "above";
          size.style.bottom = isSizeAbove ? "auto" : "-23px";
          size.style.top = isSizeAbove ? "-21px" : "auto";
        }
        previous = at(1);
        depart = end;
      }

      if (!hasFrame) frame.style.display = "none";
      if (!isVisible) {
        pointer.style.display = "none";
        return;
      }
      const leave = ease(progress(time, last.end, exit));
      position ??= { x: previous.x + (index % 2 ? -1 : 1) * leave * 40, y: previous.y + leave * 42 };
      const { x, y, height } = position;
      pointer.style.display = "block";
      pointer.style.transform = `translate3d(${x}px,${y}px,0)`;
      pointer.style.opacity = String(
        Math.min(idleOpacity, progress(time, first.start - 0.52, first.start - 0.18), 1 - leave),
      );
      // Keep each label inside the sheet and away from the text being worked on next to it.
      const { flip, above } = scenario.labels ?? {};
      pointer.toggleAttribute("data-flip", x > origin.width - 119 || matchesRule(flip, role, time, x));
      pointer.toggleAttribute("data-above", y > origin.height - 102 || matchesRule(above, role, time, x));
      pointer.toggleAttribute("data-typing", Boolean(height));
      if (height) pointer.style.setProperty("--height", `${height}px`);
    });
    root.dataset.ready ??= "true";
    return isRunning;
  }

  return { setViewport, tick };
}

export type Scene = ReturnType<typeof createScene>;
