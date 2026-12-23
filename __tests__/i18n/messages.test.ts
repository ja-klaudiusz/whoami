import { describe, expect, it } from "vitest";

import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

function keysOf(messages: object, prefix = ""): string[] {
  return Object.entries(messages).flatMap(([key, value]: [string, unknown]) =>
    typeof value === "object" && value !== null ? keysOf(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
}

describe("messages", () => {
  it("has the same keys in English and Polish", () => {
    expect(keysOf(pl)).toEqual(keysOf(en));
  });
});
