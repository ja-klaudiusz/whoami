import { useEffect, useRef, type RefObject } from "react";

import { createAssembly } from "@/assembly/assembly";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/** Assembles the cover in `ref` on load, or shows it finished when the visitor prefers reduced motion. */
export function useCoverAssembly(ref: RefObject<HTMLElement | null>) {
  const still = usePrefersReducedMotion();
  // Kept across preference changes: a finished cover never starts over.
  const assemblyRef = useRef<ReturnType<typeof createAssembly>>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const assembly = (assemblyRef.current ??= createAssembly(root));
    let layoutRequest = 0;
    let isDisposed = false;

    const update = () => assembly.update(Math.max(0, window.scrollY), window.innerHeight, still);
    const measureAndUpdate = () => {
      assembly.measure();
      update();
    };
    const scheduleLayout = () => {
      cancelAnimationFrame(layoutRequest);
      layoutRequest = requestAnimationFrame(measureAndUpdate);
    };
    // Keyboard users get the finished sheet, so focus never lands on a control that is not drawn yet.
    const finishOnTab = (event: KeyboardEvent) => {
      if (event.key === "Tab") assembly.update(Math.max(0, window.scrollY), window.innerHeight, true);
    };

    measureAndUpdate();
    const observer = new ResizeObserver(scheduleLayout);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", scheduleLayout);
    window.addEventListener("keydown", finishOnTab);
    document.fonts.ready.then(() => {
      if (!isDisposed) measureAndUpdate();
    });

    return () => {
      isDisposed = true;
      cancelAnimationFrame(layoutRequest);
      assembly.dispose();
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", scheduleLayout);
      window.removeEventListener("keydown", finishOnTab);
    };
  }, [ref, still]);
}
