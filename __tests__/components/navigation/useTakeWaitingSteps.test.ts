import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { takeWaitingStep } from "@/components/navigation/history";
import { useTakeWaitingSteps } from "@/components/navigation/useTakeWaitingSteps";

const navigation = vi.hoisted(() => ({ pathname: "/", router: { push: () => undefined } }));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => navigation.router,
}));
vi.mock("@/components/navigation/history", () => ({ takeWaitingStep: vi.fn() }));

afterEach(() => {
  navigation.pathname = "/";
  vi.clearAllMocks();
});

describe("useTakeWaitingSteps", () => {
  it("takes the next waiting step once the router arrives at each address", () => {
    const { rerender } = renderHook(() => useTakeWaitingSteps());

    expect(takeWaitingStep).toHaveBeenCalledExactlyOnceWith(navigation.router);

    navigation.pathname = "/tridid";
    rerender();

    expect(takeWaitingStep).toHaveBeenCalledTimes(2);
  });

  it("waits while the address stays", () => {
    const { rerender } = renderHook(() => useTakeWaitingSteps());

    rerender();

    expect(takeWaitingStep).toHaveBeenCalledOnce();
  });
});
