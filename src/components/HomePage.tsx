import { Cover } from "@/components/cover/Cover";
import { SiteHeader } from "@/components/SiteHeader";
import type { Locale } from "@/i18n/routing";

type HomePageProps = Readonly<{
  locale: Locale;
}>;

export function HomePage({ locale }: HomePageProps) {
  return (
    <>
      <SiteHeader locale={locale} />
      <Cover locale={locale} />
    </>
  );
}
