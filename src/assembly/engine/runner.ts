import type { Point } from "@/assembly/engine/actions/action";
import { crew as pageCrew, type Crew, type CrewMember } from "@/assembly/engine/crew";
import { createScene, hideSheet, stretchLines, type Scene } from "@/assembly/engine/scene";
import { scenarioCursors, type CursorRole, type Scenario } from "@/assembly/scenario";

// A long frame, after a background tab for example, does not make the cursors jump.
const longestFrameSeconds = 0.064;

// Cursors seen far above fly in from this far above the window, so the visitor sees them come.
const arrivalMarginPx = 40;

/**
 * The sheet shows already when motion is reduced, or when it was revealed before the scripts ran.
 */
function isShowing(root: HTMLElement) {
  const paper = root.querySelector('[data-step="paper"]');

  return paper !== null && getComputedStyle(paper).visibility === "visible";
}

/**
 * Runs the scene of a sheet while the sheet is in view. The clocks of the cursors are kept
 * when the scene is measured again, after a resize or when the browser's toolbars show or hide.
 * The sheet waits for the crew of cursors while they work on the sheet before, until they finish
 * there or the window shows more of this sheet.
 */
export function createRunner(root: HTMLElement, scenario: Scenario, crew: Crew = pageCrew) {
  const times = scenarioCursors(scenario).map(() => 0);
  let scene: Scene | undefined;
  // Where the cursors come from, once the sheet has taken them over.
  let arrivals: ReadonlyMap<CursorRole, Point> | undefined;
  let lastUpdate: Parameters<typeof update> | undefined;
  let isStale = true;
  let isDone = false;
  let hasFailed = false;
  let isVisible = false;
  let isHidden = false;
  let top = 0;
  let bottom = 0;
  let headerHeight = 0;
  let frameRequest = 0;
  let lastFrameMs = 0;

  function animate(nowMs: number) {
    frameRequest = 0;
    const seconds = Math.min(longestFrameSeconds, Math.max(0, (nowMs - lastFrameMs) / 1000));

    lastFrameMs = nowMs;
    if (!isVisible || !scene) return;

    if (scene.tick(seconds)) {
      frameRequest = requestAnimationFrame(animateSafely);
    } else if (scene.isFinished()) {
      // The cursors have left for the next sheet.
      isDone = true;
      scene = undefined;
      crew.leave(member);
    }
  }

  /** Shows the sheet as it is, without cursors, when the scene fails. */
  function reveal(error: unknown) {
    isDone = true;
    hasFailed = true;
    scene = undefined;
    cancelAnimationFrame(frameRequest);
    frameRequest = 0;

    for (const element of root.querySelectorAll("[style], [inert], [data-checking]")) {
      element.removeAttribute("style");
      element.removeAttribute("inert");
      element.removeAttribute("data-checking");
    }

    root.dataset.ready = "true";
    crew.leave(member);
    reportError(error);
  }

  function guard<Args extends unknown[]>(action: (...args: Args) => void) {
    return (...args: Args) => {
      try {
        action(...args);
      } catch (error) {
        reveal(error);
      }
    };
  }

  const animateSafely = guard(animate);
  const updateSafely = guard(update);
  const member: CrewMember = {
    finish: guard(finish),
    // Only a sheet that has been updated asks to start, so it waits with its last update.
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- set by the update before
    wake: () => updateSafely(...lastUpdate!),
    shownPx: (scrollY, viewportBottom) => Math.min(bottom, viewportBottom) - Math.max(top, scrollY + headerHeight),
  };

  // Only `update` and the crew finish the sheet, and only while it is not done yet.
  function finish() {
    isDone = true;
    (scene ?? createScene(root, scenario, times)).tick(0, true);
    scene = undefined;
    root.dataset.ready = "true";
    crew.leave(member);
  }

  /** `still` shows the finished sheet at once. */
  function update(scrollY: number, viewport: number, still: boolean) {
    if (isDone) return;
    lastUpdate = [scrollY, viewport, still];
    const viewportBottom = scrollY + viewport;

    isVisible = false;
    const isInView = top < viewportBottom;
    // A visitor with the keyboard on a sheet gets it finished, so that the control in focus is
    // never taken away.
    const focused = document.activeElement;
    const isFinished = still || (focused !== null && root.contains(focused) && focused.matches(":focus-visible"));

    if (bottom <= scrollY + headerHeight || (isFinished && isInView)) {
      finish();

      return;
    }

    if (!still && !isHidden) {
      // A sheet the visitor sees already is never hidden again.
      if (isInView && isShowing(root)) {
        finish();

        return;
      }

      hideSheet(root);
      isHidden = true;
    }

    root.dataset.ready ??= "true";
    if (!isInView) return;

    if (!scene || isStale) {
      if (!arrivals) {
        if (!crew.mayStart(member, scrollY, viewportBottom)) return;
        const windowTop = scrollY + headerHeight - arrivalMarginPx;

        arrivals = new Map([...crew.start(member)].map(([role, { x, y }]) => [role, { x, y: Math.max(y, windowTop) }]));
      }

      isStale = false;
      scene = createScene(root, scenario, times, { arrivals, see: crew.see });
      scene.setViewport(viewportBottom - top);
      scene.tick(0);
    } else {
      scene.setViewport(viewportBottom - top);
    }

    isVisible = true;

    if (!frameRequest) {
      lastFrameMs = performance.now();
      frameRequest = requestAnimationFrame(animateSafely);
    }
  }

  function measure() {
    if (hasFailed) return;
    // A registered length, so it reads in pixels.
    headerHeight = parseFloat(getComputedStyle(root).getPropertyValue("--spacing-head")) || 0;
    const rect = root.getBoundingClientRect();

    top = rect.top + window.scrollY;
    bottom = rect.bottom + window.scrollY;
    isStale = true;
    // Stretched lines depend on the loaded fonts, even when the sheet is already finished.
    if (isDone) stretchLines(root, scenario);
  }

  function dispose() {
    cancelAnimationFrame(frameRequest);
    frameRequest = 0;
    crew.forget(member);
  }

  return { measure: guard(measure), update: updateSafely, dispose };
}
