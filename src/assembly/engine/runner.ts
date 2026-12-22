import { createScene, hideSheet, stretchLines, type Scene } from "@/assembly/engine/scene";
import { scenarioCursors, type Scenario } from "@/assembly/scenario";

// A long frame, after a background tab for example, does not make the cursors jump.
const longestFrameSeconds = 0.064;

/** The sheet shows already when motion is reduced, or when it was revealed before the scripts ran. */
function isShowing(root: HTMLElement) {
  const paper = root.querySelector('[data-step="paper"]');
  return paper !== null && getComputedStyle(paper).visibility === "visible";
}

/**
 * Runs the scene of a sheet while the sheet is in view. The clocks of the cursors are kept
 * when the scene is measured again, after a resize or when the browser's toolbars show or hide.
 */
export function createRunner(root: HTMLElement, scenario: Scenario) {
  const times = scenarioCursors(scenario).map(() => 0);
  let scene: Scene | undefined;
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
    if (isVisible && scene?.tick(seconds)) frameRequest = requestAnimationFrame(animateSafely);
  }

  /** Shows the sheet as it is, without cursors, when the scene fails. */
  function reveal(error: unknown) {
    isDone = true;
    hasFailed = true;
    scene = undefined;
    cancelAnimationFrame(frameRequest);
    frameRequest = 0;
    for (const element of root.querySelectorAll("[style], [inert]")) {
      element.removeAttribute("style");
      element.removeAttribute("inert");
    }
    root.dataset.ready = "true";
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

  // Only `update` finishes the sheet, and only while it is not done yet.
  function finish() {
    isDone = true;
    (scene ?? createScene(root, scenario, times)).tick(0, true);
    scene = undefined;
    root.dataset.ready = "true";
  }

  /** `still` shows the finished sheet at once. */
  function update(scrollY: number, viewport: number, still: boolean) {
    if (isDone) return;
    const viewportBottom = scrollY + viewport;
    isVisible = false;
    const isInView = top < viewportBottom;
    // A visitor with the keyboard on a sheet gets it finished, so that the control in focus is never taken away.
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
      isStale = false;
      scene = createScene(root, scenario, times);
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
  }

  return { measure: guard(measure), update: guard(update), dispose };
}
