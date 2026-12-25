"use client";

import classNames from "classnames";
import dynamic from "next/dynamic";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { LuArrowUpRight } from "react-icons/lu";

import { readConsent, saveConsent, type Consent } from "@/analytics/consent";
import { startMeasuring, stopMeasuring } from "@/analytics/measuring";
import { consentCardId, consentStorageKey, containerId } from "@/config/analytics";

export type ConsentTexts = Readonly<{
  title: string;
  body: string;
  accept: string;
  decline: string;
  details: string;
  info: string;
  google: string;
  googleLink: string;
  withdraw: string;
  keep: string;
  on: string;
  off: string;
}>;

type ConsentCardProps = Readonly<{ texts: ConsentTexts }>;

// The package comes with the other embeds of Google, so it loads apart, once the visitor agrees:
// https://nextjs.org/docs/app/guides/lazy-loading#importing-named-exports
const GoogleTagManager = dynamic(() =>
  import("@next/third-parties/google").then(({ GoogleTagManager }) => GoogleTagManager),
);

const choiceClasses = classNames(
  "min-h-11 cursor-pointer border border-ink px-2",
  "text-sm font-medium",
  "pointed:bg-yellow pointed:text-on-yellow",
);

const agreeClasses = classNames(choiceClasses, "bg-ink text-paper");

function follow(consent: Consent | undefined) {
  if (consent === "granted") startMeasuring();
  else stopMeasuring();
}

/**
 * Asks once whether the site may measure the visit, and loads the container of Google Tag Manager
 * only when the visitor agrees: https://nextjs.org/docs/app/guides/third-party-libraries#google-tag-manager
 * A popover, so it never holds the page, and the button of the footer opens it again with no script
 * of its own: https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 */
export function ConsentCard({ texts }: ConsentCardProps) {
  const titleId = useId();
  const card = useRef<HTMLElement>(null);
  /** What had the focus when the card opened, such as the button of the footer. */
  const opener = useRef<HTMLOrSVGElement | null>(null);
  const [consent, setConsent] = useState<Consent>();

  useEffect(() => {
    const subscription = new AbortController();
    const { signal } = subscription;

    // The choice saved on this device, also when another tab or a return to the page changed it.
    const followSaved = () => {
      const saved = readConsent();

      setConsent(saved);
      follow(saved);
      // The card stays until the visitor chooses, on every page they open.
      if (!saved) card.current?.showPopover();
    };

    // Clearing the whole storage reports no key.
    const followOtherTabs = ({ key }: StorageEvent) => {
      if (key === consentStorageKey || key === null) followSaved();
    };

    const followReturn = ({ persisted }: PageTransitionEvent) => {
      if (persisted) followSaved();
    };

    // A popover opened by hand gives the focus back to nothing, so the card keeps track of it:
    // https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/beforetoggle_event
    const rememberOpener = ({ newState }: ToggleEvent) => {
      // Every element that can hold the focus can take it back.
      if (newState === "open") opener.current = document.activeElement as HTMLOrSVGElement | null;
    };

    card.current?.addEventListener("beforetoggle", rememberOpener, { signal });
    followSaved();
    window.addEventListener("storage", followOtherTabs, { signal });
    window.addEventListener("pageshow", followReturn, { signal });

    return () => subscription.abort();
  }, []);

  /** Hides the card, and gives the focus back to what opened it, if the focus was on the card. */
  const close = () => {
    const hadFocus = card.current?.contains(document.activeElement);

    card.current?.hidePopover();
    if (hadFocus) opener.current?.focus({ preventScroll: true });
  };

  const choose = (choice: Consent) => {
    saveConsent(choice);
    setConsent(choice);
    close();
    follow(choice);
  };

  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape") close();
  };

  return (
    <>
      {consent === "granted" && containerId && <GoogleTagManager gtmId={containerId} />}
      <aside
        ref={card}
        id={consentCardId}
        popover="manual"
        aria-labelledby={titleId}
        onKeyDown={closeOnEscape}
        className={classNames(
          "inset-auto bottom-7 left-7 m-0",
          "max-h-[85dvh] w-[min(24rem,calc(100vw-2rem))] overflow-auto p-5",
          "border border-ink bg-paper text-ink shadow-[4px_4px_0_var(--color-ink)]",
          "font-sans",
          "compact:bottom-[max(1rem,env(safe-area-inset-bottom))] compact:left-4",
          "print:hidden",
        )}
      >
        <div className="flex items-center justify-between border-b border-current pb-3">
          <h2 id={titleId} className="font-mono text-sm font-medium tracking-wide uppercase">
            {texts.title}
          </h2>
          <span aria-hidden="true" className="flex">
            <i className="size-3 bg-cyan" />
            <i className="size-3 bg-magenta" />
            <i className="size-3 bg-yellow" />
          </span>
        </div>
        <p className="mt-4 text-[15px]/[1.4]">{texts.body}</p>
        {consent && <p className="mt-2 text-sm font-semibold">{consent === "granted" ? texts.on : texts.off}</p>}
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer py-2 font-mono text-xs uppercase">{texts.details}</summary>
          <p className="mb-2">{texts.info}</p>
          <a
            href={texts.googleLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-2"
          >
            {texts.google}
            <LuArrowUpRight size={14} aria-hidden="true" />
          </a>
        </details>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button type="button" className={agreeClasses} onClick={() => choose("granted")}>
            {consent === "granted" ? texts.keep : texts.accept}
          </button>
          <button type="button" className={choiceClasses} onClick={() => choose("denied")}>
            {consent === "granted" ? texts.withdraw : texts.decline}
          </button>
        </div>
      </aside>
    </>
  );
}
