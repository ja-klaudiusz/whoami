import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Assembly } from "@/assembly/Assembly";
import { createRunner } from "@/assembly/engine/runner";
import type { CursorRole, Scenario } from "@/assembly/scenario";
import { isReadingMode, useIsReadingMode } from "@/hooks/useReadingMode";
import { expectAccessible } from "@tests/helpers/axe";

vi.mock("@/assembly/engine/runner", () => ({ createRunner: vi.fn() }));
vi.mock("@/hooks/useReadingMode", () => ({ isReadingMode: vi.fn(), useIsReadingMode: vi.fn() }));

const runner = { measure: vi.fn(), update: vi.fn(), dispose: vi.fn() };
// Cast out of order, to show that the cursors keep the order of their roles.
const scenario: Scenario = { cursors: { qa: [], design: [] } };
const labels: Record<CursorRole, string> = {
  frontend: "Frontend",
  design: "Design",
  architecture: "Architecture",
  ai: "AI",
  qa: "QA",
};

function renderAssembly(isReading = false) {
  vi.mocked(useIsReadingMode).mockReturnValue(isReading);
  vi.mocked(isReadingMode).mockReturnValue(isReading);

  return render(
    <Assembly scenario={scenario} cursorLabel={(role) => labels[role]} className="flex">
      <p>Sheet</p>
    </Assembly>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createRunner).mockReturnValue(runner);
  globalThis.ResizeObserver = class {
    observe = vi.fn();
    disconnect = vi.fn();
  } as unknown as typeof ResizeObserver;
  Object.defineProperty(document, "fonts", { value: { ready: new Promise(vi.fn()) }, configurable: true });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Assembly", () => {
  it("assembles the sheet it holds by its scenario", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    renderAssembly();
    vi.runAllTimers();
    const sheet = screen.getByText("Sheet").parentElement!;

    expect(createRunner).toHaveBeenCalledWith(sheet, scenario);
    expect(sheet.className).toContain("flex");
    expect(runner.update).toHaveBeenLastCalledWith(0, window.innerHeight, false);
  });

  it("casts the cursors of the scenario, in the order of their roles, with their labels", () => {
    const { container } = renderAssembly();

    expect(
      [...container.querySelectorAll("[data-cursor]")].map((cursor) => cursor.getAttribute("data-cursor")),
    ).toEqual(["design", "qa"]);
    expect(
      [...container.querySelectorAll("[data-pointer] strong")].map((label) => label.getAttribute("data-label")),
    ).toEqual(["Design", "QA"]);
  });

  it("keeps only its own classes when the sheet adds none", () => {
    vi.mocked(useIsReadingMode).mockReturnValue(false);
    vi.mocked(isReadingMode).mockReturnValue(false);
    render(
      <Assembly scenario={scenario} cursorLabel={(role) => labels[role]}>
        <p>Sheet</p>
      </Assembly>,
    );

    expect(screen.getByText("Sheet").parentElement?.className).toBe(
      "relative print:**:opacity-100! print:**:[--recolor:1]! print:**:[clip-path:none]! print:**:[stroke-dashoffset:0]!",
    );
  });

  it("shows the finished sheet in the reading mode", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    renderAssembly(true);
    vi.runAllTimers();

    expect(runner.update).toHaveBeenLastCalledWith(0, window.innerHeight, true);
  });

  it("finishes the sheet when the visitor starts using the keyboard", () => {
    renderAssembly();
    fireEvent.keyDown(window, { key: "Tab" });

    expect(runner.update).toHaveBeenLastCalledWith(0, window.innerHeight, true);
  });

  it("stops when it leaves the page", () => {
    renderAssembly().unmount();

    expect(runner.dispose).toHaveBeenCalled();
  });

  it("has no accessibility violations", async () => {
    const { container } = renderAssembly();

    await expectAccessible(container);
  });
});
