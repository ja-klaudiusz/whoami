import { advance, blend, ease, progress, visibleUntil } from "@/assembly/clock";
import { coverTimeline, type Task } from "@/assembly/timeline";

type Point = Readonly<{ x: number; y: number; height?: number }>;

// The scene draws only on the markup it was written for, so a missing part is a bug that should name itself.
function findElement<T extends Element = HTMLElement>(parent: ParentNode, selector: string): T {
  const element = parent.querySelector<T>(selector);
  if (!element) throw new Error(`The cover has no element matching ${selector}`);
  return element;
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

// Both lines of the name stretch to the width of the column.
function fitName(name: HTMLElement) {
  const lines = [...name.querySelectorAll<HTMLElement>(":scope > span")];
  for (const line of lines) line.style.transform = "none";
  const widest = Math.max(...lines.map((line) => line.getBoundingClientRect().width));
  for (const line of lines) line.style.transform = `scaleX(${name.clientWidth / widest})`;
}

/** Fits the name of a finished cover again, after a layout change, without measuring the whole scene. */
export function fitCoverName(root: HTMLElement) {
  fitName(findElement(root, '[data-step="name"]'));
}

function measureJob(task: Task, element: HTMLElement, origin: DOMRect) {
  const rect = element.getBoundingClientRect();
  const left = rect.x - origin.x;
  const top = rect.y - origin.y;
  const { width, height } = rect;
  const lines = task.action === "type" ? glyphPoints(element, origin) : undefined;
  const isInteractive = element.matches("a, button");
  // A control cannot be used until it has been drawn.
  if (task.action !== "select" && isInteractive) element.inert = true;

  function at(amount: number): Point {
    if (lines) return lines[Math.floor(amount * (lines.length - 1))];
    // The last check looks at the opposite corner of the profile while the last row is being filled.
    if (task.action === "select" && task.step === "ticket") return { x: left + width, y: top };
    const reach = task.action === "select" ? 1 : ease(amount);
    return { x: left + width * reach, y: top + height * reach };
  }

  return { ...task, element, left, top, width, height, lines, isInteractive, at };
}

// The same screens as the `compact` variant in `globals.css`.
const compactQuery = "(max-width: 850px)";

/**
 * Measures the cover once and then draws it frame by frame, straight on the DOM, so that
 * React does not have to render anything while the cursors work.
 * `times` holds the clock of each cursor and survives a new scene after a layout change.
 */
export function createCoverScene(root: HTMLElement, times: number[]) {
  const findStep = (name: string) => findElement(root, `[data-step="${name}"]`);
  const isCompact = matchMedia(compactQuery).matches;
  const name = findStep("name");
  fitName(name);

  const origin = root.getBoundingClientRect();
  const plates = [...root.querySelectorAll<SVGGElement>("[data-plate]")];
  const cursors = [...root.querySelectorAll<HTMLElement>("[data-cursor]")];
  const tracks = coverTimeline(!isCompact).map((tasks, index) => {
    const frame = findElement(cursors[index], "[data-frame]");
    return {
      jobs: tasks.map((task) => measureJob(task, findStep(task.step), origin)),
      pointer: findElement(cursors[index], "[data-pointer]"),
      frame,
      size: findElement(frame, "[data-size]"),
      lastTime: -1,
      limit: 0,
    };
  });

  const rule = findStep("rule");
  const ticket = findStep("ticket");
  const next = findStep("next");
  const arrow = next.querySelector("svg");
  const bio = findStep("bio");
  const show = (element: Element & ElementCSSInlineStyle, amount: number) => {
    element.style.opacity = String(amount);
  };

  // Each cursor stops where the visible part of the sheet ends.
  function setViewport(bottom: number) {
    for (const track of tracks) track.limit = visibleUntil(track.jobs, bottom);
  }

  // Elements that more than one cursor works on, or that no cursor touches.
  function drawSharedSteps(index: number, time: number) {
    if (index === 0) show(bio, progress(time, 1.83, 1.87));
    if (index === 1) {
      next.style.setProperty("--fill", `${progress(time, 8.78, 9.2) * 100}%`);
      name.style.setProperty("--offset", `${0.014 + 0.052 * (1 - ease(progress(time, 1.56, 2.3)))}em`);
      plates.forEach((plate, plateIndex) => {
        const away = 1 - ease(progress(time, 4.16 + plateIndex * 0.1, 5.24 + plateIndex * 0.1));
        plate.style.translate = `${(plateIndex - 1) * 65 * away}px ${(plateIndex === 1 ? -1 : 1) * 42 * away}px`;
      });
    }
    if (index === 2) {
      show(rule, progress(time, 1, 1.24));
      show(ticket, progress(time, 4.5, 4.73));
    }
    if (index === 3 && arrow) {
      arrow.style.opacity = String(progress(time, 9.55, 9.75));
      next.inert = time < 9.68;
    }
  }

  /** Moves every cursor by `seconds`, or to the end with `complete`. Returns whether any cursor still runs. */
  function tick(seconds: number, complete = false) {
    let isRunning = false;
    tracks.forEach((track, index) => {
      const { jobs, frame, pointer, size } = track;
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
      drawSharedSteps(index, time);

      let previous: Point = { x: origin.width * (index % 2 ? 0.83 : 0.13), y: first.top - 54 };
      let depart = Math.max(0, first.start - 0.52);
      const isVisible = time >= depart && time < exit && time < track.limit;
      let position: Point | undefined;
      let hasFrame = false;
      let idleOpacity = 1;

      for (const job of jobs) {
        const { step: id, start, end, element, action, left, top, width, height, at } = job;
        const amount = progress(time, start, end);
        const point = at(amount);
        if (job.isInteractive && action !== "select" && id !== "next") element.inert = amount < 1;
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
        } else if (action === "draw" && id !== "ticket" && id !== "next") {
          show(element, progress(time, end - 0.1, end + 0.12));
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
          size.dataset.label = action === "select" ? "✓ OK" : `${Math.round(frameWidth)} × ${Math.round(frameHeight)}`;
          size.style.display = id === "paper" ? "none" : "block";
          const isSizeAbove = id === "next" || id === "ticket";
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
      // Keep each label inside the sheet and away from the text being typed next to it.
      pointer.toggleAttribute("data-flip", x > origin.width - 119 || (index === 2 && time > 5.4 && x > 123));
      pointer.toggleAttribute(
        "data-above",
        y > origin.height - 102 ||
          (index === 4 && time < 8) ||
          (index === 3 && time > 5.5) ||
          (index === 2 && time > 9),
      );
      pointer.toggleAttribute("data-typing", Boolean(height));
      if (height) pointer.style.setProperty("--height", `${height}px`);
    });
    root.dataset.ready ??= "true";
    return isRunning;
  }

  return { setViewport, tick };
}

export type CoverScene = ReturnType<typeof createCoverScene>;
