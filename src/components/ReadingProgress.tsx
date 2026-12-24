"use client";

import classNames from "classnames";
import { m, useScroll } from "framer-motion";

/**
 * A bar along the middle of the header border that grows with the part of the page read. The scroll
 * moves it through a motion value, so React does not render on every frame:
 * https://motion.dev/docs/react-scroll-animations
 * It follows the scroll directly, with no motion of its own, so it needs no reduced motion variant.
 */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();

  // 3px tall, 2px over and 1px under the bottom of the header, so it runs along the middle of the
  // 1px border. Forced colors drop the gradient, so there the bar takes the color of the text.
  return (
    <m.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className={classNames(
        "absolute inset-x-0 -bottom-0.5 h-0.75 origin-left",
        "bg-linear-to-r from-cyan via-magenta to-yellow",
        "forced-colors:bg-[CanvasText] forced-colors:bg-none forced-colors:forced-color-adjust-none",
      )}
    />
  );
}
