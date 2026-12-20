import { render, screen, waitFor } from "@testing-library/react";
import { domAnimation, m, motion } from "framer-motion";
import { describe, expect, it, vi } from "vitest";

import { MotionProvider } from "@/components/MotionProvider";
import motionFeatures from "@/components/motionFeatures";

describe("MotionProvider", () => {
  it("renders lightweight motion components", async () => {
    render(
      <MotionProvider>
        <m.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          Animated
        </m.p>
      </MotionProvider>,
    );

    expect(screen.getByText("Animated")).toBeDefined();
    await waitFor(() => expect(screen.getByText("Animated").style.opacity).toBe("1"));
  });

  it("rejects the full motion component, which would bundle every feature", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() =>
      render(
        <MotionProvider>
          <motion.p>Heavy</motion.p>
        </MotionProvider>,
      ),
    ).toThrow();
  });

  it("loads the DOM animation features", () => {
    expect(motionFeatures).toBe(domAnimation);
  });
});
