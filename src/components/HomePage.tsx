import { getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/routing";

type HomePageProps = Readonly<{
  locale: Locale;
}>;

export async function HomePage({ locale }: HomePageProps) {
  const t = await getTranslations({ locale, namespace: "Site" });

  return (
    <main>
      <h1>{t("name")}</h1>
    </main>
  );
}
