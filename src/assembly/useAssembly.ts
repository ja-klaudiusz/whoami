import { useEffect, useRef, type RefObject } from "react";

import { createRunner } from "@/assembly/engine/runner";
import type { Scenario } from "@/assembly/scenario";
import { isReadingMode, useIsReadingMode } from "@/hooks/useReadingMode";

/**
 * Assembles the sheet in `ref` as it comes into view, or shows it finished in the reading mode.
 * The runner keeps the scenario it started with.
 */
export function useAssembly(ref: RefObject<HTMLElement | null>, scenario: Scenario) {
  // Only a change of the mode, which starts the effect again: the effect reads the mode itself.
  const isReading = useIsReadingMode();
  // Kept across changes of the mode: a finished sheet never starts over.
  const runnerRef = useRef<ReturnType<typeof createRunner>>(null);

  useEffect(() => {
    const root = ref.current;

    if (!root) return;
    const runner = (runnerRef.current ??= createRunner(root, scenario));
    let layoutRequest = 0;
    let updateTimer = 0;
    let isDisposed = false;

    // Read from the document, since during hydration the hook still tells the static page.
    const update = () => runner.update(Math.max(0, window.scrollY), window.innerHeight, isReadingMode());

    const measureAndUpdate = () => {
      runner.measure();
      update();
    };

    // Every sheet measures itself at once, before any of them writes to the page, so the browser
    // lays the page out once, and a scroll that comes before the setup finds each sheet measured.
    // Each sheet then sets itself up in a task of its own, so no long task blocks the page:
    // https://web.dev/articles/optimize-long-tasks
    const measureAndQueueUpdate = () => {
      runner.measure();
      clearTimeout(updateTimer);
      updateTimer = window.setTimeout(update);
    };

    const scheduleLayout = () => {
      cancelAnimationFrame(layoutRequest);
      layoutRequest = requestAnimationFrame(measureAndUpdate);
    };

    // Keyboard users get the finished sheet, so focus never lands on a control that is not drawn
    // yet.
    const finishOnTab = (event: KeyboardEvent) => {
      if (event.key === "Tab") runner.update(Math.max(0, window.scrollY), window.innerHeight, true);
    };

    measureAndQueueUpdate();
    const observer = new ResizeObserver(scheduleLayout);

    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", scheduleLayout);
    window.addEventListener("keydown", finishOnTab);
    // Settled already when the fonts came before the scripts, so it runs right after the effects,
    // in their task, and queues its setup too.
    void document.fonts.ready.then(() => {
      if (!isDisposed) measureAndQueueUpdate();
    });

    return () => {
      isDisposed = true;
      clearTimeout(updateTimer);
      cancelAnimationFrame(layoutRequest);
      runner.dispose();
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", scheduleLayout);
      window.removeEventListener("keydown", finishOnTab);
    };
  }, [ref, scenario, isReading]);
}
