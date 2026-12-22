import { getTranslations } from "next-intl/server";

import { Sheet } from "@/components/sheet/Sheet";
import { TurningChair } from "@/components/tridid/TurningChair";
import { trididScenario, trididStep } from "@/components/tridid/trididScenario";
import type { Locale } from "@/i18n/routing";

type TrididSheetProps = Readonly<{
  locale: Locale;
}>;

export async function TrididSheet({ locale }: TrididSheetProps) {
  const t = await getTranslations({ locale, namespace: "Chapters.tridid" });
  const tSheet = await getTranslations({ locale, namespace: "Sheet" });

  return (
    <Sheet
      locale={locale}
      chapter="tridid"
      scenario={trididScenario}
      step={trididStep}
      titleSize="large"
      buttons={[
        {
          link: trididStep("project-link"),
          label: trididStep("project-label"),
          href: t("url"),
          text: tSheet("visit"),
          look: "solid",
        },
        {
          link: trididStep("demo-link"),
          label: trididStep("demo-label"),
          href: t("demoUrl"),
          text: t("demo"),
          look: "outline",
        },
      ]}
    >
      <TurningChair step={trididStep("model")} sliderStep={trididStep("rotation")} label={t("turn")} />
    </Sheet>
  );
}
