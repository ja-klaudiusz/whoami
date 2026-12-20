import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createAssembly } from "@/assembly/assembly";
import { CoverWorkspace } from "@/components/cover/CoverWorkspace";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

vi.mock("@/assembly/assembly", () => ({ createAssembly: vi.fn() }));
vi.mock("@/hooks/usePrefersReducedMotion", () => ({ usePrefersReducedMotion: vi.fn() }));

const assembly = { measure: vi.fn(), update: vi.fn(), dispose: vi.fn() };

function preferReducedMotion(reduce: boolean) {
  vi.mocked(usePrefersReducedMotion).mockReturnValue(reduce);
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createAssembly).mockReturnValue(assembly);
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Object.defineProperty(document, "fonts", { value: { ready: new Promise(() => {}) }, configurable: true });
});

describe("CoverWorkspace", () => {
  it("assembles the cover it holds", () => {
    preferReducedMotion(false);
    render(
      <CoverWorkspace>
        <p>Sheet</p>
      </CoverWorkspace>,
    );

    expect(createAssembly).toHaveBeenCalledWith(screen.getByText("Sheet").parentElement);
    expect(assembly.measure).toHaveBeenCalled();
    expect(assembly.update).toHaveBeenLastCalledWith(0, window.innerHeight, false);
  });

  it("shows the finished cover when motion is reduced", () => {
    preferReducedMotion(true);
    render(<CoverWorkspace>Sheet</CoverWorkspace>);

    expect(assembly.update).toHaveBeenLastCalledWith(0, window.innerHeight, true);
  });

  it("finishes the cover when the visitor starts using the keyboard", () => {
    preferReducedMotion(false);
    render(<CoverWorkspace>Sheet</CoverWorkspace>);
    fireEvent.keyDown(window, { key: "Tab" });

    expect(assembly.update).toHaveBeenLastCalledWith(0, window.innerHeight, true);
  });

  it("stops when it leaves the page", () => {
    preferReducedMotion(false);
    const { unmount } = render(<CoverWorkspace>Sheet</CoverWorkspace>);
    unmount();

    expect(assembly.dispose).toHaveBeenCalled();
  });
});
