import { FaceScanPoster } from "@/components/healook/FaceScanPoster";
import { healookScenario, healookStep } from "@/components/healook/healookScenario";
import { Sheet } from "@/components/sheet/Sheet";
import type { Locale } from "@/i18n/routing";

type HealookSheetProps = Readonly<{
  locale: Locale;
}>;

export function HealookSheet({ locale }: HealookSheetProps) {
  return (
    <Sheet
      locale={locale}
      chapter="healook"
      scenario={healookScenario}
      step={healookStep}
      titleSize="large"
      illustrationSize="small"
    >
      <FaceScanPoster />
    </Sheet>
  );
}
