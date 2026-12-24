import { render, waitFor } from "@testing-library/react";
import { motionValue } from "framer-motion";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MotionProvider } from "@/components/MotionProvider";
import { ReadingProgress } from "@/components/ReadingProgress";
import { expectAccessible } from "@tests/helpers/axe";

// jsdom has no scrolling element to measure, so the test sets the part of the page scrolled itself.
// The mock reads the value only when the bar renders, after this module has set it.
const scrollYProgress = motionValue(0);

vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useScroll: () => ({ scrollYProgress }),
}));

function renderBar() {
  // The bar follows its motion value once the motion features of the page have loaded.
  const { container } = render(
    <MotionProvider>
      <ReadingProgress />
    </MotionProvider>,
  );

  const bar = container.firstElementChild;

  if (!(bar instanceof HTMLElement)) throw new Error("The bar is missing.");

  return { container, bar };
}

afterEach(() => {
  scrollYProgress.set(0);
});

describe("ReadingProgress", () => {
  it("shows no progress at the top of the page", () => {
    const { bar } = renderBar();

    expect(bar.style.transform).toBe("scaleX(0)");
  });

  it("grows with the part of the page scrolled, once the motion features have loaded", async () => {
    const { bar } = renderBar();

    scrollYProgress.set(0.25);

    await waitFor(() => {
      expect(bar.style.transform).toBe("scaleX(0.25)");
    });
  });

  it("hides the bar from assistive technology, which reads the page itself", async () => {
    const { container, bar } = renderBar();

    expect(bar).toHaveAttribute("aria-hidden", "true");
    await expectAccessible(container);
  });
});
