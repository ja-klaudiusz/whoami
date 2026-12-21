import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("siteUrl", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllEnvs());

  it.each([undefined, ""])("is the local server when SITE_URL is %j", async (address) => {
    vi.stubEnv("SITE_URL", address);

    const { siteUrl } = await import("@/config/site");

    expect(siteUrl.href).toBe("http://localhost:3000/");
  });

  it("is the address the site is built for", async () => {
    vi.stubEnv("SITE_URL", "https://example.com");

    const { siteUrl } = await import("@/config/site");

    expect(siteUrl.href).toBe("https://example.com/");
  });

  it("stops the build when SITE_URL is not a full address", async () => {
    vi.stubEnv("SITE_URL", "example.com");

    await expect(import("@/config/site")).rejects.toThrow("Invalid URL");
  });
});
