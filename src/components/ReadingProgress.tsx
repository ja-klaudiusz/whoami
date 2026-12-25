"use client";

import classNames from "classnames";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { useRef } from "react";

/**
 * A bar along the middle of the header border that grows with the part of the page read. The scroll
 * reaches it through a motion value, written straight to its style, so React does not render on
 * every frame and no motion features load: https://motion.dev/docs/react-use-motion-value-event
 * It follows the scroll directly, with no motion of its own, so it needs no reduced motion variant.
 */
export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    bar.current?.style.setProperty("transform", `scaleX(${String(progress)})`);
  });

  // 3px tall, 2px over and 1px under the bottom of the header, so it runs along the middle of the
  // 1px border. Forced colors drop the gradient, so there the bar takes the color of the text.
  return (
    <div
      ref={bar}
      aria-hidden="true"
      style={{ transform: "scaleX(0)" }}
      className={classNames(
        "absolute inset-x-0 -bottom-0.5 h-0.75 origin-left",
        "bg-linear-to-r from-cyan via-magenta to-yellow",
        "forced-colors:bg-[CanvasText] forced-colors:bg-none forced-colors:forced-color-adjust-none",
      )}
    />
  );
}
