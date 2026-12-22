import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ToolsLine } from "@/components/sheet/ToolsLine";

describe("ToolsLine", () => {
  it("marks the line, its rule, each tool and each slash before a tool as steps", () => {
    const { container } = render(<ToolsLine step={(name) => ({ "data-step": name })} tools="Lorem / Ipsum / Dolor" />);
    const steps = [...container.querySelectorAll<HTMLElement>("[data-step]")].map(({ dataset }) => dataset.step);

    expect(steps).toEqual(["tools", "tools-rule", "tool-1", "slash-2", "tool-2", "slash-3", "tool-3"]);
    expect(container.textContent).toBe("Lorem / Ipsum / Dolor");
  });
});
