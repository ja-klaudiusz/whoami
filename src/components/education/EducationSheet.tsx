import { getTranslations } from "next-intl/server";

import type { StepMarker } from "@/assembly";

import { BookPoster } from "@/components/education/BookPoster";
import { pulls, type Pull } from "@/components/education/bookModel";
import { EducationDetails } from "@/components/education/EducationDetails";
import { educationScenario, educationStep } from "@/components/education/educationScenario";
import { Sheet } from "@/components/sheet/Sheet";
import type { Locale } from "@/i18n/routing";
import type messages from "@/messages/en.json";

type Details = (typeof messages)["Chapters"]["education"]["details"];

type EducationSheetProps = Readonly<{
  locale: Locale;
}>;

export async function EducationSheet({ locale }: EducationSheetProps) {
  const t = await getTranslations({ locale, namespace: "Chapters.education" });

  return (
    <Sheet
      locale={locale}
      chapter="education"
      scenario={educationScenario}
      step={educationStep}
      titleSize="large"
      details={
        <EducationDetails
          label={t("details.label")}
          tables={[
            { label: t("details.studies"), rows: t.raw("details.degrees") as Details["degrees"] },
            { label: t("details.training"), rows: t.raw("details.courses") as Details["courses"], isDense: true },
          ]}
        />
      }
    >
      <BookPoster
        initial={t("initial")}
        pullSteps={Object.fromEntries(pulls.map((name) => [name, educationStep(name)])) as Record<Pull, StepMarker>}
      />
    </Sheet>
  );
}
