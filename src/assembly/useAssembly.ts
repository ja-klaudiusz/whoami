import { useEffect, useRef, type RefObject } from "react";

import { createRunner } from "@/assembly/engine/runner";
import type { Scenario } from "@/assembly/scenario";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/**
 * Assembles the sheet in `ref` as it comes into view, or shows it finished when the visitor
 * prefers reduced motion. The runner keeps the scenario it started with.
 */
export function useAssembly(ref: RefObject<HTMLElement | null>, scenario: Scenario) {
  const still = usePrefersReducedMotion();
  // Kept across preference changes: a finished sheet never starts over.
  const runnerRef = useRef<ReturnType<typeof createRunner>>(null);

  useEffect(() => {
    const root = ref.current;

    if (!root) return;
    const runner = (runnerRef.current ??= createRunner(root, scenario));
    let layoutRequest = 0;
    let isDisposed = false;

    const update = () => runner.update(Math.max(0, window.scrollY), window.innerHeight, still);

    const measureAndUpdate = () => {
      runner.measure();
      update();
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

    measureAndUpdate();
    const observer = new ResizeObserver(scheduleLayout);

    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", scheduleLayout);
    window.addEventListener("keydown", finishOnTab);
    void document.fonts.ready.then(() => {
      if (!isDisposed) measureAndUpdate();
    });

    return () => {
      isDisposed = true;
      cancelAnimationFrame(layoutRequest);
      runner.dispose();
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", scheduleLayout);
      window.removeEventListener("keydown", finishOnTab);
    };
  }, [ref, scenario, still]);
}
