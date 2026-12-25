import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NotFoundPage } from "@/components/NotFoundPage";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { expectAccessible } from "@tests/helpers/axe";

const notices = [
  { lang: "en", path: "/", messages: en },
  { lang: "pl", path: "/pl/", messages: pl },
] as const;

describe("NotFoundPage", () => {
  it("names the error once for every language", async () => {
    render(await NotFoundPage());

    expect(screen.getByRole("heading", { level: 1, name: "404" })).toBeInTheDocument();
  });

  it.each(notices)(
    "tells in $lang that the page is missing and leads back to its cover",
    async ({ lang, path, messages }) => {
      const { container } = render(await NotFoundPage());
      const notice = container.querySelector(`section[lang="${lang}"]`);

      if (!(notice instanceof HTMLElement)) throw new Error(`The ${lang} notice is missing.`);

      expect(within(notice).getByRole("heading", { level: 2, name: messages.NotFound.title })).toBeInTheDocument();
      expect(within(notice).getByText(messages.NotFound.body)).toBeInTheDocument();
      expect(within(notice).getByRole("link", { name: messages.NotFound.home })).toHaveAttribute("href", path);
    },
  );

  it("is accessible", async () => {
    const { container } = render(await NotFoundPage());

    await expectAccessible(container);
  });
});
