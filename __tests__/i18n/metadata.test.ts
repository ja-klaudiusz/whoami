import { describe, expect, it } from "vitest";

import { getRootMetadata } from "@/i18n/metadata";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

describe("getRootMetadata", () => {
  it("builds the English title and description", async () => {
    expect(await getRootMetadata("en")).toEqual({
      title: "Klaudiusz Marszałek — Senior Software Engineer",
      description: en.Site.bio,
    });
  });

  it("builds the Polish title and description", async () => {
    expect(await getRootMetadata("pl")).toEqual({
      title: "Klaudiusz Marszałek — Starszy inżynier oprogramowania",
      description: pl.Site.bio,
    });
  });
});
