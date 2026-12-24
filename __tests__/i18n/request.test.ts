import { describe, expect, it } from "vitest";

import getConfig from "@/i18n/request";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

type CreateConfig = (params: { locale?: string }) => Promise<{ locale: string; messages: unknown }>;

const createConfig = getConfig as unknown as CreateConfig;

describe("request config", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ])("uses the messages of the locale named by the call, $locale", async ({ locale, messages }) => {
    expect(await createConfig({ locale })).toEqual({ locale, messages });
  });

  it.each([undefined, "de"])("fails for %s instead of rendering in another language", async (locale) => {
    await expect(createConfig({ locale })).rejects.toThrow(
      `A translation was asked for without a known locale: ${locale}.`,
    );
  });
});
