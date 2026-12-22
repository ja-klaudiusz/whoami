import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FaceScanPoster } from "@/components/healook/FaceScanPoster";

describe("FaceScanPoster", () => {
  it("shows the finder, the face, its mesh, the beam and the landmarks, as a picture assistive technology skips", () => {
    const { container } = render(<FaceScanPoster />);
    const steps = [...container.querySelectorAll<SVGElement>("[data-step]")].map(({ dataset }) => dataset.step);

    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(steps).toEqual(["finder", "face", "mesh", "beam", "landmarks"]);
  });

  it("measures the face by five landmarks", () => {
    const { container } = render(<FaceScanPoster />);

    expect(container.querySelectorAll('[data-step="landmarks"] circle')).toHaveLength(5);
  });
});
