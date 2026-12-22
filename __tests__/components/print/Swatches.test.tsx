import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Swatches } from "@/components/print/Swatches";
import { expectAccessible } from "@tests/helpers/axe";

function inksOf(container: HTMLElement) {
  return [...container.querySelectorAll("i")].map((swatch) => ({
    color: [...swatch.classList].find((name) => name.startsWith("bg-")),
    hidden: swatch.classList.contains("last:hidden"),
  }));
}

describe("Swatches", () => {
  it("shows the four process inks, hidden from assistive technology", () => {
    const { container } = render(<Swatches />);

    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
    expect(inksOf(container).map(({ color }) => color)).toEqual(["bg-cyan", "bg-magenta", "bg-yellow", "bg-ink"]);
    expect(inksOf(container).some(({ hidden }) => hidden)).toBe(false);
  });

  it("can leave out the key ink", () => {
    const { container } = render(<Swatches withKey={false} />);

    expect(inksOf(container).every(({ hidden }) => hidden)).toBe(true);
  });

  it("marks each ink as a step of its own, counted from 1, when asked", () => {
    const { container } = render(<Swatches inkStep={(ink) => ({ "data-step": `ink-${ink}` })} />);
    const steps = [...container.querySelectorAll("i")].map((swatch) => swatch.dataset.step);

    expect(steps).toEqual(["ink-1", "ink-2", "ink-3", "ink-4"]);
  });

  it.each([true, false])("has no accessibility violations with the key %s", async (withKey) => {
    const { container } = render(<Swatches withKey={withKey} />);

    await expectAccessible(container);
  });
});
