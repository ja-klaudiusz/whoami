import { cubicBezier, transform } from "framer-motion";

import { controlSelector, type Point, type StepElement } from "@/assembly/engine/actions/action";
import { actions } from "@/assembly/engine/actions";
import { advance, blend, ease, leaveSeconds, progress, visibleUntil } from "@/assembly/engine/clock";
import { measureStretch } from "@/assembly/engine/lines";
import {
  scenarioCursors,
  type CursorRole,
  type Effect,
  type LabelRule,
  type Scenario,
  type StepOptions,
  type Task,
} from "@/assembly/scenario";

// The scene draws only on the markup its scenario was written for, so a missing part is a bug that
// should name itself.
function findElement(parent: ParentNode, selector: string): StepElement {
  const element = parent.querySelector<StepElement>(selector);

  if (!element) throw new Error(`The sheet has no element matching ${selector}`);

  return element;
}

const stepSelector = (name: string) => `[data-step="${name}"]`;

/** Stretches the lines of the scenario's stretched step to the step's width. */
export function stretchLines(root: HTMLElement, scenario: Scenario) {
  if (!scenario.stretchLines) return;
  const step = findElement(root, stepSelector(scenario.stretchLines));

  step.style.setProperty("--stretch", String(measureStretch(step).scale));
}

/**
 * The box of a step; a part of an illustration only as far as the illustration shows it, which an
 * svg clips to.
 */
function visibleRect(element: StepElement) {
  const rect = element.getBoundingClientRect();
  const picture = element instanceof SVGElement ? element.ownerSVGElement?.getBoundingClientRect() : undefined;

  if (!picture) return rect;
  const left = Math.max(rect.left, picture.left);
  const top = Math.max(rect.top, picture.top);
  const right = Math.min(rect.right, picture.right);
  const bottom = Math.min(rect.bottom, picture.bottom);

  return new DOMRect(left, top, Math.max(0, right - left), Math.max(0, bottom - top));
}

function measureJob(task: Task, element: StepElement, origin: DOMRect, options: StepOptions) {
  const { builds, prepare } = actions[task.action];
  const rect = visibleRect(element);
  const box = { left: rect.x - origin.x, top: rect.y - origin.y, width: rect.width, height: rect.height };
  // An element always has a text, if only an empty one.
  const end = task.end ?? task.start + task.pace * element.textContent.length;
  // A control cannot be used until it has been built.
  const control = element instanceof HTMLElement && element.matches(controlSelector) ? element : undefined;

  if (builds && control) control.inert = true;
  const prepared = prepare({ ...box, element, origin, end, options });

  // Controls that wait for this step to finish.
  const enables: HTMLElement[] = [];

  return { ...task, ...box, ...prepared, end, options, builds, control, enables };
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

// The paper and the steps next to it. The steps on the paper show and hide with it.
function outerSteps(root: HTMLElement) {
  const paper = findElement(root, stepSelector("paper"));

  return [...root.querySelectorAll<StepElement>("[data-step]")].filter(
    (step) => step === paper || !paper.contains(step),
  );
}

/**
 * Hides a sheet that waits out of view, so that it is not revealed before its turn. Its scene
 * shows it again.
 */
export function hideSheet(root: HTMLElement) {
  for (const step of outerSteps(root)) step.style.opacity = "0";
}

// The same screens as the `compact` variant in `globals.css`.
const compactQuery = "(max-width: 850px)";

// A cursor that comes from the sheet before reaches its first step within this time, and waits
// there.
const flightSeconds = 0.8;

/**
 * Where the cursors that come from the sheet before were last seen, and who keeps track of them,
 * in page coordinates.
 */
export type Handover = Readonly<{
  arrivals?: ReadonlyMap<CursorRole, Point>;
  see?: (role: CursorRole, point: Point) => void;
}>;

/**
 * Measures a sheet once and then draws it frame by frame, straight on the DOM, so that
 * React does not have to render anything while the cursors work.
 * `times` holds the clock of each cursor and survives a new scene after a layout change.
 */
export function createScene(root: HTMLElement, scenario: Scenario, times: number[], handover: Handover = {}) {
  const isCompact = matchMedia(compactQuery).matches;

  // The first frame hides again what the cursors have yet to build, before the browser paints.
  for (const step of outerSteps(root)) step.style.removeProperty("opacity");

  const origin = root.getBoundingClientRect();
  const pageOrigin = { x: origin.left + window.scrollX, y: origin.top + window.scrollY };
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

  // A cursor keeps pace with one other cast cursor, which runs on its own.
  const leaders = new Map(
    cursors.map(([role, tasks]) => [role, new Set(tasks.flatMap(({ keepsPaceWith }) => keepsPaceWith ?? []))]),
  );

  for (const [role, roles] of leaders) {
    if (roles.size > 1) throw new Error(`The ${role} cursor keeps pace with more than one cursor`);

    for (const leader of roles) {
      if (leader === role) throw new Error(`The ${role} cursor cannot keep pace with itself`);
      if (!castRoles.has(leader)) throw new Error(`The scenario has no ${leader} cursor`);
      if (leaders.get(leader)?.size)
        throw new Error(`The ${role} cursor cannot keep pace with ${leader}, which keeps pace too`);
    }
  }

  const allTasks = cursors.flatMap(([, tasks]) => tasks);

  for (const [name, options] of Object.entries<StepOptions | undefined>(scenario.steps ?? {})) {
    const { enabledAfter } = options ?? {};

    if (!enabledAfter) continue;
    const blocker = allTasks.find((task) => task.step === enabledAfter && actions[task.action].builds);

    if (!blocker) throw new Error(`The scenario has no step ${enabledAfter} to enable ${name} after`);
    if (blocker.wideOnly) throw new Error(`${name} cannot wait for ${enabledAfter}, which narrow screens skip`);
  }

  // Every step is measured where it ends, also one that another cursor was still moving.
  const shownTasks = cursors.flatMap(([, tasks]) => tasks.filter((task) => !(isCompact && task.wideOnly)));

  for (const task of shownTasks) actions[task.action].clear?.(findElement(root, stepSelector(task.step)));
  stretchLines(root, scenario);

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

  // A cursor that keeps pace with another waits for it from its first such task on, until that one
  // has left.
  const paces = tracks.map(({ jobs }) => {
    const paced = jobs.find((job) => job.keepsPaceWith);
    const leader = tracks.findIndex(({ role }) => role === paced?.keepsPaceWith);
    const leaderJobs = tracks[leader]?.jobs ?? [];

    return paced && leaderJobs.length
      ? { from: paced.start, leader, leaderExit: leaderJobs[leaderJobs.length - 1].end + leaveSeconds }
      : undefined;
  });

  // A control that waits for another step is enabled by the cursor that does that step.
  const allJobs = tracks.flatMap((track) => track.jobs);

  for (const job of allJobs) {
    const { enabledAfter } = job.options;

    if (!enabledAfter || !job.builds) continue;
    if (!job.control) throw new Error(`Only a control can wait for another step: ${job.step}`);
    allJobs.find((other) => other.step === enabledAfter && other.builds)?.enables.push(job.control);
  }

  // Each cursor stops where the visible part of the sheet ends.
  function setViewport(bottom: number) {
    for (const track of tracks) track.limit = visibleUntil(track.jobs, bottom);
  }

  /**
   * Moves every cursor by `seconds`, or to the end with `complete`. Returns whether any cursor
   * still runs.
   */
  function tick(seconds: number, complete = false) {
    let isRunning = false;

    tracks.forEach((track, index) => {
      const { role, jobs, effects, frame, pointer, size } = track;

      // A cursor whose steps are all skipped on this screen stays away.
      if (!jobs.length) return;
      const first = jobs[0];
      const last = jobs[jobs.length - 1];
      const exit = last.end + leaveSeconds;
      const pace = paces[index];
      const leaderTime = pace && times[pace.leader] < pace.leaderExit ? times[pace.leader] : Infinity;
      const limit = Math.min(track.limit, Math.max(pace?.from ?? 0, leaderTime));
      const time = complete ? exit : advance(times[index], limit, seconds);

      times[index] = time;
      if (time < limit) isRunning = true;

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

      const arrival = handover.arrivals?.get(role);
      let previous: Point = arrival
        ? { x: arrival.x - pageOrigin.x, y: arrival.y - pageOrigin.y }
        : { x: origin.width * (index % 2 ? 0.83 : 0.13), y: first.top - 54 };
      let depart = arrival ? 0 : Math.max(0, first.start - 0.52);
      const isVisible = time >= depart && time < exit && time < track.limit;
      let position: Point | undefined;
      let hasFrame = false;
      let idleOpacity = 1;

      for (const job of jobs) {
        const { start, end, control, options, left, top, width, height, at, render } = job;
        const amount = progress(time, start, end);

        if (control && job.builds && !options.enabledAfter) control.inert = amount < 1;
        for (const waiting of job.enables) waiting.inert = amount < 1;
        render?.({ time, amount });
        if (!isVisible) continue;

        if (!position && time < start) {
          const target = at(0);
          // A cursor from the sheet before flies to its first step at once.
          const isArriving = arrival !== undefined && job === first;
          const rest = isArriving ? Math.min(start, flightSeconds) : depart;
          // Between distant steps the cursor fades out and waits, so it does not cross other
          // labels.
          const isIdle = start - rest > 0.73 && rest > 0;

          if (isIdle) {
            idleOpacity = 1 - progress(time, rest, rest + 0.18) + progress(time, start - 0.34, start - 0.09);
          }

          const travel = ease(
            isArriving ? progress(time, 0, rest) : progress(time, isIdle ? start - 0.38 : depart, start),
          );

          position = {
            x: blend(previous.x, target.x, travel),
            y: blend(previous.y, target.y, travel) - Math.sin(travel * Math.PI) * (isCompact ? 14 : 35),
          };
        }

        if (time >= start && time <= end) position = at(amount);

        if (job.frame && time >= start && amount >= (job.frame.from ?? 0) && time < end + 0.16) {
          hasFrame = true;
          const reach = job.frame.reach(amount);
          const frameWidth = width * (job.frame.reachAcross?.(amount) ?? reach);
          const frameHeight = height * reach;
          const frameOpacity = 1 - progress(time, end, end + 0.16);
          const shift = job.frame.shift?.(amount) ?? { x: 0, y: 0 };
          const turn = job.frame.turn?.(amount) ?? 0;

          frame.style.cssText =
            `display:block;transform:translate(${left + shift.x}px,${top + shift.y}px) rotate(${turn}deg);` +
            `transform-origin:0 0;width:${frameWidth}px;height:${frameHeight}px;opacity:${frameOpacity}`;
          frame.toggleAttribute("data-sides", job.frame.hasSideHandles === true);
          size.dataset.label = job.frame.label(frameWidth, frameHeight, amount);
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
      handover.see?.(role, { x: x + pageOrigin.x, y: y + pageOrigin.y });
      pointer.style.opacity = String(
        Math.min(idleOpacity, arrival ? 1 : progress(time, first.start - 0.52, first.start - 0.18), 1 - leave),
      );
      // Keep each label inside the sheet and away from the text being worked on next to it.
      const { flip, above, belowTyping } = scenario.labels ?? {};
      const isNearBottom = y > origin.height - 102;
      // Near the bottom a label goes above, except when its cursor leaves the sheet from a line it
      // has typed.
      const isLeavingLine = isNearBottom && time > last.end && Boolean(previous.height);
      const isBelow = belowTyping === true && (Boolean(height) || isLeavingLine);

      pointer.toggleAttribute("data-flip", x > origin.width - 119 || matchesRule(flip, role, time, x));
      pointer.toggleAttribute("data-below", isBelow);
      pointer.toggleAttribute("data-above", !isBelow && (isNearBottom || matchesRule(above, role, time, x)));
      pointer.toggleAttribute("data-typing", Boolean(height));
      if (height) pointer.style.setProperty("--height", `${height}px`);
    });
    root.dataset.ready ??= "true";

    return isRunning;
  }

  /** Whether every cursor has done its steps and left the sheet. */
  function isFinished() {
    return tracks.every(({ jobs }, index) => !jobs.length || times[index] >= jobs[jobs.length - 1].end + leaveSeconds);
  }

  return { setViewport, tick, isFinished };
}

export type Scene = ReturnType<typeof createScene>;
