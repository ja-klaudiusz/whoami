import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CvEntry } from "@/components/cv/CvEntry";
import { expectAccessible } from "@tests/helpers/axe";

const texts = ["Built the checkout.", "Mentored the team."];

describe("CvEntry", () => {
  it("names the entry with its role and tells its period, texts and tools", () => {
    render(<CvEntry period="2020 — 2024" title="Shop" role="Developer" texts={texts} tools="React / Node.js" />);

    expect(screen.getByRole("heading", { level: 3, name: "Shop Developer" })).toBeInTheDocument();
    expect(screen.getByText("2020 — 2024")).toBeInTheDocument();
    expect(screen.getByText(texts[0])).toBeInTheDocument();
    expect(screen.getByText(texts[1])).toBeInTheDocument();
    expect(screen.getByText("React / Node.js")).toBeInTheDocument();
  });

  it("leaves out the role and the tools when it has none", () => {
    const { container } = render(<CvEntry period="2026" title="Workshops" texts={["Taught programming."]} />);

    expect(screen.getByRole("heading", { level: 3, name: "Workshops" })).toBeInTheDocument();
    expect(container.querySelectorAll("p")).toHaveLength(2);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <CvEntry period="2020 — 2024" title="Shop" role="Developer" texts={texts} tools="React / Node.js" />,
    );

    await expectAccessible(container);
  });
});
