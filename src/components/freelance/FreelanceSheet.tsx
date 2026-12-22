import { getTranslations } from "next-intl/server";

import { freelanceScenario, freelanceStep } from "@/components/freelance/freelanceScenario";
import { StorefrontPoster } from "@/components/freelance/StorefrontPoster";
import { Sheet } from "@/components/sheet/Sheet";
import type { Locale } from "@/i18n/routing";

type FreelanceSheetProps = Readonly<{
  locale: Locale;
}>;

export async function FreelanceSheet({ locale }: FreelanceSheetProps) {
  const t = await getTranslations({ locale, namespace: "Chapters.freelance" });

  return (
    <Sheet locale={locale} chapter="freelance" scenario={freelanceScenario} step={freelanceStep} titleSize="medium">
      <StorefrontPoster year={t("year")} />
    </Sheet>
  );
}
