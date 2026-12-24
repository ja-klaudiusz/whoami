import type { StepElement } from "@/assembly/engine/actions/action";

/**
 * How much the lines of a step, each a span right inside it, widen so that the widest fills the
 * step. The lines widen by the step's `--stretch`, so copies of them inside the step widen too.
 * They are measured unstretched, and left so.
 */
export function measureStretch(element: StepElement) {
  const lines = [...element.querySelectorAll<HTMLElement>(":scope > span")];

  if (!lines.length) throw new Error(`The step ${element.dataset.step} has no lines to stretch`);
  element.style.setProperty("--stretch", "1");
  const widest = Math.max(...lines.map((line) => line.getBoundingClientRect().width));

  return element.clientWidth / widest;
}
