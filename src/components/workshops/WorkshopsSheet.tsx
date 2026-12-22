import { Sheet } from "@/components/sheet/Sheet";
import { WorkshopPoster } from "@/components/workshops/WorkshopPoster";
import { workshopsScenario, workshopsStep } from "@/components/workshops/workshopsScenario";
import type { Locale } from "@/i18n/routing";

type WorkshopsSheetProps = Readonly<{
  locale: Locale;
}>;

export function WorkshopsSheet({ locale }: WorkshopsSheetProps) {
  return (
    <Sheet locale={locale} chapter="workshops" scenario={workshopsScenario} step={workshopsStep} titleSize="medium">
      <WorkshopPoster />
    </Sheet>
  );
}
