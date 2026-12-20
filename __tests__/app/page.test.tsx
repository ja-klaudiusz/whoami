import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import HomePage from "@/app/page";

describe("HomePage", () => {
  it("shows the name as the main heading", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { level: 1, name: "Klaudiusz Marszałek" })).toBeDefined();
  });

  it("puts the heading inside the main landmark", () => {
    render(<HomePage />);

    expect(screen.getByRole("main").querySelector("h1")).not.toBeNull();
  });
});
