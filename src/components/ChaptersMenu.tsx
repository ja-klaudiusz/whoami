"use client";

import classNames from "classnames";
import { useId, useRef } from "react";
import { LuArrowUpRight, LuMenu, LuX } from "react-icons/lu";

import { SheetLink } from "@/components/navigation/SheetLink";
import { Swatches } from "@/components/print/Swatches";
import { useAddressPath } from "@/hooks/useAddressPath";
import { useReadingMode } from "@/hooks/useReadingMode";

type ChapterEntry = Readonly<{
  /** The address of the cover or of a sheet. */
  href: string;
  /** The number of the sheet, counted from the cover. */
  number: string;
  name: string;
}>;

type ChaptersMenuProps = Readonly<{
  /** The name of the list, on the button that opens it and over the list. */
  label: string;
  closeLabel: string;
  cover: ChapterEntry;
  /** The sheets under the cover, grouped by their kind, in their order. */
  groups: readonly Readonly<{ label: string; entries: readonly ChapterEntry[] }>[];
  /** The button of the reading mode, and the words of its state. */
  reading: Readonly<{ label: string; on: string; off: string }>;
}>;

const labelTypeClasses = "font-mono text-[12px]/[1.4] font-medium tracking-[0.04em]";

const squareButtonClasses = classNames(
  "flex items-center justify-center",
  "size-11 border border-ink",
  "hover:bg-yellow hover:text-on-yellow",
  // Firefox draws the frame of a button gray in forced colors; it takes the ink of its icon.
  "forced-colors:border-[ButtonText]",
);

/**
 * The menu button and the chapters it opens: a modal dialog, which holds the focus until it closes
 * and then hands it back to the button. A link closes it as it leads to its sheet, and so do a
 * click outside it, the close button, and Escape:
 * https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 * Above the list, a toggle button switches the reading mode:
 * https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed
 */
export function ChaptersMenu({ label, closeLabel, cover, groups, reading }: ChaptersMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOnBackdrop = useRef(false);
  const id = useId();
  const titleId = `${id}title`;
  const addressPath = useAddressPath();
  const [isReading, setReading] = useReadingMode();
  const closeDialog = () => dialogRef.current?.close();

  const renderEntry = ({ href, number, name }: ChapterEntry) => (
    <li key={href}>
      <SheetLink
        href={href}
        aria-current={href === addressPath ? "page" : undefined}
        onFollow={closeDialog}
        className={classNames(
          "flex items-center gap-4",
          "border-b border-ink px-1.5 py-3",
          "text-[17px]/[1.4]",
          "hover:bg-yellow hover:text-on-yellow",
          "aria-[current=page]:bg-yellow aria-[current=page]:text-on-yellow",
          "forced-colors:aria-[current=page]:underline",
        )}
      >
        <span className={labelTypeClasses}>{number}</span>
        {name}
        <LuArrowUpRight size={16} aria-hidden="true" className="ml-auto" />
      </SheetLink>
    </li>
  );

  return (
    <>
      <button
        type="button"
        aria-label={label}
        className={classNames(squareButtonClasses, "noscript:hidden compact:size-10")}
        onClick={() => dialogRef.current?.showModal()}
      >
        <LuMenu size={21} aria-hidden="true" />
      </button>
      {/*
        A press on the backdrop lands on the dialog itself, outside the box of its content. Both the
        press and the click must, since a drag from inside that ends outside clicks the dialog too.
        Its content scrolls in a box of its own, so a press on the scrollbar is not on the dialog.
      */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className={classNames(
          "m-auto max-h-none w-[min(500px,92vw)] overflow-hidden",
          "border border-ink",
          "bg-paper text-ink",
          "backdrop:bg-black/60",
        )}
        onPointerDown={(event) => {
          pressedOnBackdrop.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (pressedOnBackdrop.current && event.target === event.currentTarget) closeDialog();
        }}
      >
        <div className="max-h-[90svh] overflow-y-auto overscroll-contain p-6">
          <div className="mb-5 flex items-center justify-between">
            <Swatches />
            <button type="button" aria-label={closeLabel} className={squareButtonClasses} onClick={closeDialog}>
              <LuX size={21} aria-hidden="true" />
            </button>
          </div>
          <h2
            id={titleId}
            className={classNames(
              "mb-5",
              "font-display leading-none tracking-[-0.02em]",
              "text-fluid [--fluid-text:clamp(36px,10vw,62px)]",
            )}
          >
            {label}
          </h2>
          <button
            type="button"
            aria-pressed={isReading}
            className={classNames(
              "group flex w-full items-center justify-between",
              "mb-8 border-y border-ink px-1.5 py-3",
              "text-[17px]/[1.4]",
            )}
            onClick={() => setReading(!isReading)}
          >
            {reading.label}
            {/* The pressed state already tells it to assistive technologies. */}
            <span
              aria-hidden="true"
              className={classNames(
                labelTypeClasses,
                "border border-current px-2 py-0.5 uppercase",
                "group-aria-pressed:not-group-hover:bg-ink group-aria-pressed:not-group-hover:text-paper",
                "group-hover:bg-yellow group-hover:text-on-yellow",
              )}
            >
              {isReading ? reading.on : reading.off}
            </span>
          </button>
          <nav aria-labelledby={titleId}>
            <ol className="border-t border-ink">{renderEntry(cover)}</ol>
            {groups.map((group, index) => {
              const headingId = `${id}group-${index}`;

              return (
                <section key={group.label} className="mt-8">
                  <h3 id={headingId} className={classNames("mb-2", labelTypeClasses, "text-ink/77 uppercase")}>
                    {group.label}
                  </h3>
                  <ol aria-labelledby={headingId} className="border-t border-ink">
                    {group.entries.map(renderEntry)}
                  </ol>
                </section>
              );
            })}
          </nav>
        </div>
      </dialog>
    </>
  );
}
