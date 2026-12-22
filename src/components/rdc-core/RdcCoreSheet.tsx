import { getTranslations } from "next-intl/server";

import { RuleEnginePoster } from "@/components/rdc-core/RuleEnginePoster";
import { rdcCoreScenario, rdcCoreStep } from "@/components/rdc-core/rdcCoreScenario";
import { Sheet } from "@/components/sheet/Sheet";
import type { Locale } from "@/i18n/routing";

type RdcCoreSheetProps = Readonly<{
  locale: Locale;
}>;

export async function RdcCoreSheet({ locale }: RdcCoreSheetProps) {
  const t = await getTranslations({ locale, namespace: "Chapters.rdc-core" });
  const tSheet = await getTranslations({ locale, namespace: "Sheet" });

  return (
    <Sheet
      locale={locale}
      chapter="rdc-core"
      scenario={rdcCoreScenario}
      step={rdcCoreStep}
      titleSize="large"
      illustrationSize="small"
      buttons={[
        {
          link: rdcCoreStep("project-link"),
          label: rdcCoreStep("project-label"),
          href: t("url"),
          text: tSheet("source"),
          look: "solid",
        },
        {
          link: rdcCoreStep("demo-link"),
          label: rdcCoreStep("demo-label"),
          href: t("demoUrl"),
          text: t("demo"),
          look: "outline",
        },
      ]}
    >
      <RuleEnginePoster />
    </Sheet>
  );
}
