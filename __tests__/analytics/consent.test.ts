import { afterEach, describe, expect, it, vi } from "vitest";

import { readConsent, saveConsent } from "@/analytics/consent";
import { consentDays, consentStorageKey } from "@/config/analytics";

const day = 24 * 60 * 60 * 1000;

afterEach(() => {
  localStorage.clear();
  vi.useRealTimers();
});

describe("consent", () => {
  it.each(["granted", "denied"] as const)("keeps a choice: %s", (consent) => {
    saveConsent(consent);

    expect(readConsent()).toBe(consent);
  });

  it("counts a choice for as long as it lasts, and asks again after", () => {
    vi.useFakeTimers({ now: 0 });
    saveConsent("granted");

    vi.setSystemTime(consentDays * day - 1);
    expect(readConsent()).toBe("granted");
    vi.setSystemTime(consentDays * day);
    expect(readConsent()).toBeUndefined();
  });

  it.each([
    ["nothing", null],
    ["something else", "granted"],
    ["no object", "null"],
    ["no time", JSON.stringify({ consent: "granted" })],
    ["no choice", JSON.stringify({ until: Date.now() + day })],
    ["a time that is no number", JSON.stringify({ consent: "granted", until: "tomorrow" })],
    ["an unknown choice", JSON.stringify({ consent: "maybe", until: Date.now() + day })],
  ])("assumes no consent from %s", (_, saved) => {
    if (saved !== null) localStorage.setItem(consentStorageKey, saved);

    expect(readConsent()).toBeUndefined();
  });

  it("assumes no consent, and keeps nothing, while the storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    expect(() => saveConsent("granted")).not.toThrow();
    expect(readConsent()).toBeUndefined();
  });
});
