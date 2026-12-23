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

  it("reports features that fail to load and keeps the page as it is", async () => {
    const error = new Error("chunk failed");

    vi.doMock("@/components/motionFeatures", () => {
      throw error;
    });
    vi.resetModules();
    const report = vi.spyOn(window, "reportError").mockImplementation(() => {});

    try {
      const { MotionProvider: FreshProvider } = await import("@/components/MotionProvider");

      render(
        <FreshProvider>
          <p>Content</p>
        </FreshProvider>,
      );

      await vi.waitFor(() => expect(report).toHaveBeenCalledOnce());
      expect(screen.getByText("Content")).toBeDefined();
    } finally {
      vi.doUnmock("@/components/motionFeatures");
    }
  });

  it("loads the DOM animation features", () => {
    expect(motionFeatures).toBe(domAnimation);
  });
});
