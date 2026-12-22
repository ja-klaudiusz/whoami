import { Sheet } from "@/components/sheet/Sheet";
import { PaymentPoster } from "@/components/worldline/PaymentPoster";
import { worldlineScenario, worldlineStep } from "@/components/worldline/worldlineScenario";
import type { Locale } from "@/i18n/routing";

type WorldlineSheetProps = Readonly<{
  locale: Locale;
}>;

export function WorldlineSheet({ locale }: WorldlineSheetProps) {
  return (
    <Sheet locale={locale} chapter="worldline" scenario={worldlineScenario} step={worldlineStep} titleSize="medium">
      <PaymentPoster />
    </Sheet>
  );
}
