import { getTranslations } from "next-intl/server";

import { SiteHeader } from "@/components/SiteHeader";
import type { Locale } from "@/i18n/routing";

type CvPageProps = Readonly<{
  locale: Locale;
}>;

/** The CV set for printing. Only its title so far. */
export async function CvPage({ locale }: CvPageProps) {
  const t = await getTranslations({ locale, namespace: "Cv" });

  return (
    <>
      <SiteHeader locale={locale} href="/cv" />
      <main className="m-auto w-sheet py-12">
        <h1 className="font-display text-[48px]/none">{t("title")}</h1>
      </main>
    </>
  );
}
