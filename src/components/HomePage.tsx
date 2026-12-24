import type { ReactNode } from "react";

import { Cover } from "@/components/cover/Cover";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { Portfolio } from "@/components/Portfolio";
import { ScrollToSheet } from "@/components/navigation/ScrollToSheet";
import { SiteHeader } from "@/components/SiteHeader";
import { getSheetPaths } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

type HomePageProps = Readonly<{
  locale: Locale;
  /** The page of the address: the home page or a sheet. */
  children?: ReactNode;
}>;

export function HomePage({ locale, children }: HomePageProps) {
  return (
    <>
      {children}
      <ScrollToSheet paths={getSheetPaths(locale)} />
      <SiteHeader locale={locale} />
      <Cover locale={locale} />
      <Portfolio locale={locale} />
      <SiteFooter locale={locale} />
    </>
  );
}
