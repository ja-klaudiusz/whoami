import { describe, expect, it, vi } from "vitest";

import getConfig from "@/i18n/request";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

vi.mock("next-intl/server", () => ({
  getRequestConfig: (create: unknown) => create,
}));

type CreateConfig = (params: { locale?: string }) => Promise<{ locale: string; messages: unknown }>;

const createConfig = getConfig as unknown as CreateConfig;

describe("request config", () => {
  it("uses the explicit locale and its messages", async () => {
    expect(await createConfig({ locale: "pl" })).toEqual({ locale: "pl", messages: pl });
  });

  it.each([undefined, "de"])("falls back to English for %s", async (locale) => {
    expect(await createConfig({ locale })).toEqual({ locale: "en", messages: en });
  });
});
