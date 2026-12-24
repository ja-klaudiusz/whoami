"use client";

import { LuPrinter } from "react-icons/lu";

type PrintButtonProps = Readonly<{
  label: string;
  className: string;
}>;

/** Prints the page once its fonts have loaded, so the print never falls back to other faces. */
export function PrintButton({ label, className }: PrintButtonProps) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        void document.fonts.ready.then(() => {
          window.print();
        });
      }}
    >
      <LuPrinter size={18} aria-hidden="true" />
      <span className="compact-screen:sr-only">{label}</span>
    </button>
  );
}
