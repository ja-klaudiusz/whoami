import { getTranslations } from "next-intl/server";

import { FreelanceSheet } from "@/components/freelance/FreelanceSheet";
import type { Locale } from "@/i18n/routing";

type PortfolioProps = Readonly<{
  locale: Locale;
}>;

/** The sheets of the CV, one chapter after another. */
export async function Portfolio({ locale }: PortfolioProps) {
  const t = await getTranslations({ locale, namespace: "Sheet" });

  return (
    <section aria-label={t("portfolio")} className="overflow-clip pb-[10vh]">
      <FreelanceSheet locale={locale} />
    </section>
  );
}
