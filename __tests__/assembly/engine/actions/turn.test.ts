import { describe, expect, it, vi } from "vitest";

import { turnAction as turn } from "@/assembly/engine/actions/turn";
import { turnEvent } from "@/assembly/scenario";

function measure() {
  const element = document.createElementNS("http://www.w3.org/2000/svg", "g");

  return { element, origin: new DOMRect(), left: 100, top: 20, width: 200, height: 100, end: 2, options: {} };
}

describe("turn", () => {
  it("leaves its step as it is, without a frame", () => {
    expect(turn.builds).toBe(false);
    expect(turn.prepare(measure()).frame).toBeUndefined();
  });

  it("drags across the step in a low arc", () => {
    const { at } = turn.prepare(measure());

    expect([0, 0.5, 1].map(at)).toEqual([
      { x: 140, y: 68 },
      { x: 200, y: 61 },
      { x: 260, y: 68 },
    ]);
  });

  it("tells the step how far it is turned, once for every move of the turn", () => {
    const step = measure();
    const turned = vi.fn<(amount: number) => void>();

    step.element.addEventListener(turnEvent, (event) => turned((event as CustomEvent<number>).detail));
    const { render } = turn.prepare(step);

    for (const amount of [0, 0, 0.5, 0.5, 1]) render?.({ time: amount, amount });

    expect(turned.mock.calls).toEqual([[0], [0.5], [1]]);
  });
});
