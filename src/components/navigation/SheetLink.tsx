"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

import { moveToSheet } from "@/components/navigation/history";
import { findTarget } from "@/components/navigation/scrolling";

type SheetLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> &
  Readonly<{
    /** The address of the cover or of a sheet. */
    href: string;
    /** Called as the link is followed, before the page moves, such as to close its dialog. */
    onFollow?: () => void;
  }>;

/**
 * A link to the cover or to a sheet. On the page of the sheets it scrolls there itself and keeps
 * the page, while the router renders the title and the metadata of the address; elsewhere, as on
 * the CV, the router leads there as usual. `onNavigate` hears only the clicks the router would
 * follow, and leaves new tabs and downloads to the browser:
 * https://nextjs.org/docs/app/api-reference/components/link#onnavigate
 */
export function SheetLink({ href, onFollow, ...props }: SheetLinkProps) {
  const router = useRouter();

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        onFollow?.();

        const target = findTarget(href);

        if (!target) return;
        event.preventDefault();
        moveToSheet(router, href, target);
      }}
    />
  );
}
