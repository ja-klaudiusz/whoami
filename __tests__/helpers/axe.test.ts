import { describe, expect, it } from "vitest";

import { expectAccessible } from "@tests/helpers/axe";

describe("expectAccessible", () => {
  it("passes accessible markup", async () => {
    document.body.innerHTML = `<button type="button">Open</button>`;

    await expectAccessible(document.body);
  });

  it("names the rule and the element that break it", async () => {
    document.body.innerHTML = `<button type="button" id="empty"></button>`;

    await expect(expectAccessible(document.body)).rejects.toThrow("button-name: #empty");
  });
});
