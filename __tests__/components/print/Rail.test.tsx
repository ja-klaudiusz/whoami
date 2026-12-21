import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Rail } from "@/components/print/Rail";

describe("Rail", () => {
  it("holds its content at the height and with the space it is given", () => {
    render(<Rail className="h-13 px-1">Sheet</Rail>);

    expect([...screen.getByText("Sheet").classList]).toEqual(expect.arrayContaining(["h-13", "px-1", "font-mono"]));
  });
});
