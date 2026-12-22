import { getTranslations } from "next-intl/server";

import { ReceiptPoster } from "@/components/proxima-pos/ReceiptPoster";
import { proximaPosScenario, proximaPosStep } from "@/components/proxima-pos/proximaPosScenario";
import { Sheet } from "@/components/sheet/Sheet";
import type { Locale } from "@/i18n/routing";

type ProximaPosSheetProps = Readonly<{
  locale: Locale;
}>;

export async function ProximaPosSheet({ locale }: ProximaPosSheetProps) {
  const t = await getTranslations({ locale, namespace: "Chapters.proxima-pos" });

  return (
    <Sheet
      locale={locale}
      chapter="proxima-pos"
      scenario={proximaPosScenario}
      step={proximaPosStep}
      titleSize="medium"
      buttons={[
        {
          link: proximaPosStep("project-link"),
          label: proximaPosStep("project-label"),
          href: t("url"),
          text: t("site"),
          look: "solid",
        },
      ]}
    >
      <ReceiptPoster ticket={t("ticket")} order={t("order")} />
    </Sheet>
  );
}
