import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { saveConsent } from "@/analytics/consent";
import { startMeasuring, stopMeasuring } from "@/analytics/measuring";
import { ConsentCard } from "@/components/consent/ConsentCard";
import { getConsentTexts } from "@/components/consent/consentTexts";
import { consentCardId, consentDays, consentStorageKey } from "@/config/analytics";
import type { Locale } from "@/i18n/routing";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { expectAccessible } from "@tests/helpers/axe";

type ContainerProps = Readonly<{ gtmId: string }>;

interface Config {
  containerId: string | undefined;
}

const config = vi.hoisted((): Config => ({ containerId: "GTM-AB12CD" }));

vi.mock("@/config/analytics", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/config/analytics")>()),
  get containerId() {
    return config.containerId;
  },
}));
vi.mock("@/analytics/measuring", () => ({ startMeasuring: vi.fn(), stopMeasuring: vi.fn() }));
vi.mock("@next/third-parties/google", () => ({
  GoogleTagManager: ({ gtmId }: ContainerProps) => <span data-container={gtmId} />,
}));

const messages = { en, pl } as const;
const { Consent } = en;

// jsdom has no popovers, so the cards shown are kept here, and a card tells it opens as a browser
// does. Its own styles hide every popover, and what is hidden takes no focus, so they show here.
const shown = new Set<HTMLElement>();
const showPopovers = document.createElement("style");

showPopovers.textContent = "[popover] { display: block; }";

beforeAll(() => {
  document.head.append(showPopovers);

  HTMLElement.prototype.showPopover = function showPopover(this: HTMLElement) {
    this.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState: "open" }));
    shown.add(this);
  };

  HTMLElement.prototype.hidePopover = function hidePopover(this: HTMLElement) {
    this.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState: "closed" }));
    shown.delete(this);
  };
});

afterAll(() => {
  showPopovers.remove();
  // @ts-expect-error -- jsdom has no popovers of its own to bring back.
  delete HTMLElement.prototype.showPopover;
  // @ts-expect-error -- as above.
  delete HTMLElement.prototype.hidePopover;
});

afterEach(() => {
  shown.clear();
  localStorage.clear();
  vi.mocked(startMeasuring).mockClear();
  vi.mocked(stopMeasuring).mockClear();
  config.containerId = "GTM-AB12CD";
});

async function renderCard(locale: Locale = "en") {
  const { container } = render(<ConsentCard texts={await getConsentTexts(locale)} />);
  const card = screen.getByRole("complementary", { hidden: true });

  return { card, container };
}

const findContainer = (root: HTMLElement) => root.querySelector("[data-container]");
const getChoice = (card: HTMLElement, name: string) => within(card).getByRole("button", { hidden: true, name });

describe("ConsentCard", () => {
  it.each(["en", "pl"] as const)("asks in %s with words that name what is measured", async (locale) => {
    const texts = messages[locale].Consent;
    const { card, container } = await renderCard(locale);

    expect(card).toHaveAttribute("id", consentCardId);
    expect(card).toHaveAttribute("popover", "manual");
    expect(card).toHaveAttribute(
      "aria-labelledby",
      within(card).getByRole("heading", { hidden: true, level: 2, name: texts.title }).id,
    );
    expect(card).toHaveTextContent(texts.body);
    expect(card).toHaveTextContent(texts.info.replace("{days}", String(consentDays)));
    expect(within(card).getByRole("link", { hidden: true, name: texts.google })).toHaveAttribute(
      "href",
      texts.googleLink,
    );
    expect(getChoice(card, texts.accept)).toBeInTheDocument();
    expect(getChoice(card, texts.decline)).toBeInTheDocument();
    await expectAccessible(container);
  });

  it("opens the policy of Google in a new tab", async () => {
    const { card } = await renderCard();
    const link = within(card).getByRole("link", { hidden: true, name: Consent.google });

    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("offers the agreement first, filled in ink", async () => {
    const { card } = await renderCard();
    const accept = getChoice(card, Consent.accept);
    const decline = getChoice(card, Consent.decline);

    expect(within(card).getAllByRole("button", { hidden: true })).toEqual([accept, decline]);
    expect(accept).toHaveClass("bg-ink", "text-paper");
    expect(decline).not.toHaveClass("bg-ink");
  });

  it("asks a visitor who has not chosen, and measures nothing meanwhile", async () => {
    const { card, container } = await renderCard();

    expect(shown).toContain(card);
    expect(stopMeasuring).toHaveBeenCalled();
    expect(startMeasuring).not.toHaveBeenCalled();
    expect(findContainer(container)).toBeNull();
  });

  it("asks also in a build without a container, but loads nothing once the visitor accepts", async () => {
    config.containerId = undefined;
    const { card, container } = await renderCard();

    expect(shown).toContain(card);
    fireEvent.click(getChoice(card, Consent.accept));
    expect(shown).not.toContain(card);
    expect(findContainer(container)).toBeNull();
  });

  it("loads the container once the visitor accepts, and keeps the choice", async () => {
    const { card, container } = await renderCard();

    fireEvent.click(getChoice(card, Consent.accept));

    expect(shown).not.toContain(card);
    await waitFor(() => {
      expect(findContainer(container)).toHaveAttribute("data-container", "GTM-AB12CD");
    });
    expect(startMeasuring).toHaveBeenCalled();
    expect(localStorage.getItem(consentStorageKey)).toContain('"consent":"granted"');
  });

  it("measures nothing once the visitor declines, and keeps the choice", async () => {
    const { card, container } = await renderCard();

    vi.mocked(stopMeasuring).mockClear();
    fireEvent.click(getChoice(card, Consent.decline));

    expect(shown).not.toContain(card);
    expect(findContainer(container)).toBeNull();
    expect(stopMeasuring).toHaveBeenCalled();
    expect(localStorage.getItem(consentStorageKey)).toContain('"consent":"denied"');
  });

  it("measures at once for a visitor who agreed before, and offers to withdraw", async () => {
    saveConsent("granted");
    const { card, container } = await renderCard();

    expect(shown.size).toBe(0);
    expect(startMeasuring).toHaveBeenCalled();
    await waitFor(() => {
      expect(findContainer(container)).not.toBeNull();
    });
    expect(card).toHaveTextContent(Consent.on);
    expect(getChoice(card, Consent.withdraw)).toBeInTheDocument();
    expect(getChoice(card, Consent.keep)).toBeInTheDocument();
  });

  it("tells a visitor who declined before that analytics is off", async () => {
    saveConsent("denied");
    const { card } = await renderCard();

    expect(shown.size).toBe(0);
    expect(card).toHaveTextContent(Consent.off);
    expect(getChoice(card, Consent.accept)).toBeInTheDocument();
  });

  it.each([consentStorageKey, null])("follows a choice made in another tab, reported by the key %j", async (key) => {
    const { container } = await renderCard();

    saveConsent("granted");
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key }));
    });

    await waitFor(() => {
      expect(findContainer(container)).not.toBeNull();
    });
  });

  it("ignores what another tab stores of its own", async () => {
    const { container } = await renderCard();

    saveConsent("granted");
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: "theme" }));
    });

    expect(findContainer(container)).toBeNull();
  });

  it("follows a choice made while the visitor was away, once the browser returns to the page", async () => {
    const { container } = await renderCard();

    saveConsent("granted");
    act(() => {
      window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: false }));
    });
    expect(findContainer(container)).toBeNull();

    act(() => {
      window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
    });
    await waitFor(() => {
      expect(findContainer(container)).not.toBeNull();
    });
  });

  it.each([
    ["a choice", (card: HTMLElement) => fireEvent.click(getChoice(card, Consent.withdraw))],
    ["Escape", (card: HTMLElement) => fireEvent.keyDown(card, { key: "Escape" })],
  ])("gives the focus back to what opened the card after %s", async (_, closeCard) => {
    saveConsent("granted");
    const { card } = await renderCard();
    const settings = document.body.appendChild(document.createElement("button"));

    settings.focus();
    act(() => card.showPopover());
    getChoice(card, Consent.withdraw).focus();
    closeCard(card);

    expect(shown).not.toContain(card);
    expect(settings).toHaveFocus();
    settings.remove();
  });

  it("moves the focus nowhere when nothing opened the card", async () => {
    saveConsent("denied");
    const { card } = await renderCard();
    const accept = getChoice(card, Consent.accept);

    accept.focus();
    fireEvent.keyDown(card, { key: "Escape" });

    expect(accept).toHaveFocus();
  });

  it("closes on Escape without a choice", async () => {
    const { card } = await renderCard();

    fireEvent.keyDown(card, { key: "Enter" });
    expect(shown).toContain(card);

    fireEvent.keyDown(card, { key: "Escape" });
    expect(shown).not.toContain(card);
    expect(localStorage.getItem(consentStorageKey)).toBeNull();
  });
});
