import { ChairVariantsPoster } from "@/components/nowy-styl/ChairVariantsPoster";
import { nowyStylScenario, nowyStylStep } from "@/components/nowy-styl/nowyStylScenario";
import { Sheet } from "@/components/sheet/Sheet";
import type { Locale } from "@/i18n/routing";

type NowyStylSheetProps = Readonly<{
  locale: Locale;
}>;

export function NowyStylSheet({ locale }: NowyStylSheetProps) {
  return (
    <Sheet locale={locale} chapter="nowy-styl" scenario={nowyStylScenario} step={nowyStylStep} titleSize="large">
      <ChairVariantsPoster />
    </Sheet>
  );
}
