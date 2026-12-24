import { afterEach, describe, expect, it, vi } from "vitest";

import { InlineScript } from "@/components/InlineScript";
import { renderHeadScript } from "@tests/helpers/headScript";

const source = "document.title = 'read';";

/** Renders the script as markup, and tells the type and source it carries. */
function renderScript() {
  const script = renderHeadScript(<InlineScript html={source} />);

  return { type: script.type, source: script.text };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("InlineScript", () => {
  it("renders a script that runs from the HTML of the server", () => {
    vi.stubGlobal("window", undefined);

    expect(renderScript()).toEqual({ type: "text/javascript", source });
  });

  it("renders plain text on the client, where React would never run a script", () => {
    expect(renderScript()).toEqual({ type: "text/plain", source });
  });
});
