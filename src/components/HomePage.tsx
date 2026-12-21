import { Cover } from "@/components/cover/Cover";
import { Portfolio } from "@/components/Portfolio";
import { ProfilePageJsonLd } from "@/components/ProfilePageJsonLd";
import { SiteHeader } from "@/components/SiteHeader";
import type { Locale } from "@/i18n/routing";

type HomePageProps = Readonly<{
  locale: Locale;
}>;

export function HomePage({ locale }: HomePageProps) {
  return (
    <>
      <ProfilePageJsonLd locale={locale} />
      <SiteHeader locale={locale} />
      <Cover locale={locale} />
      <Portfolio locale={locale} />
    </>
  );
}
