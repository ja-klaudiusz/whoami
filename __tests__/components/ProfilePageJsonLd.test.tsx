import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, onTestFinished } from "vitest";

import { ProfilePageJsonLd } from "@/components/ProfilePageJsonLd";
import { siteUrl } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

async function renderScript(locale: Locale, href?: string) {
  const markup = renderToStaticMarkup(await ProfilePageJsonLd({ locale, href }));
  const page = new DOMParser().parseFromString(markup, "text/html");
  const scripts = [...page.querySelectorAll("script")];

  expect(scripts).toHaveLength(1);

  return scripts[0];
}

describe("ProfilePageJsonLd", () => {
  it.each([
    { locale: "en", path: "/", messages: en },
    { locale: "pl", path: "/pl/", messages: pl },
  ] as const)("describes the person on the $locale page", async ({ locale, path, messages }) => {
    const script = await renderScript(locale);

    expect(script.type).toBe("application/ld+json");
    expect(JSON.parse(script.text)).toEqual({
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      url: new URL(path, siteUrl).href,
      inLanguage: locale,
      mainEntity: {
        "@type": "Person",
        name: messages.Site.name,
        jobTitle: messages.Site.role,
        sameAs: Object.values(messages.ProfilePage.links),
        knowsAbout: Object.values(messages.ProfilePage.topics),
      },
    });
  });

  it.each([
    { locale: "en", path: "/tridid/" },
    { locale: "pl", path: "/pl/tridid/" },
  ] as const)("names the address of a sheet on the $locale page", async ({ locale, path }) => {
    const script = await renderScript(locale, "/tridid");

    expect((JSON.parse(script.text) as { url: string }).url).toBe(new URL(path, siteUrl).href);
  });

  it("keeps a text that would end the script inside it", async () => {
    const { react } = en.ProfilePage.topics;

    onTestFinished(() => void (en.ProfilePage.topics.react = react));
    // Quoted, so that the catalog reads the tags as text.
    en.ProfilePage.topics.react = "'</script><script>alert(1)</script>'";

    const { mainEntity } = JSON.parse((await renderScript("en")).text) as { mainEntity: { knowsAbout: string[] } };

    expect(mainEntity.knowsAbout[0]).toBe("</script><script>alert(1)</script>");
  });
});
