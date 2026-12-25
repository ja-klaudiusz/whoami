import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { parseContainerId } from "@/config/analytics";

describe("parseContainerId", () => {
  it.each(["GTM-AB12CD", " GTM-AB12CD\n"])("reads %j", (value) => {
    expect(parseContainerId(value)).toBe("GTM-AB12CD");
  });

  it.each([undefined, "", "GTM-", "gtm-ab12cd", "G-AB12CD", "GTM-AB 12"])("finds no container in %j", (value) => {
    expect(parseContainerId(value)).toBeUndefined();
  });
});

describe("containerId", () => {
  // The module is read again with the environment of each test.
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("comes from the environment of the build", async () => {
    vi.stubEnv("NEXT_PUBLIC_GTM_ID", "GTM-AB12CD");

    expect((await import("@/config/analytics")).containerId).toBe("GTM-AB12CD");
  });

  it("is missing from a build without it", async () => {
    vi.stubEnv("NEXT_PUBLIC_GTM_ID", undefined);

    expect((await import("@/config/analytics")).containerId).toBeUndefined();
  });
});
