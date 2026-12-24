import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { EducationSheet } from "@/components/education/EducationSheet";
import { FreelanceSheet } from "@/components/freelance/FreelanceSheet";
import { HealookSheet } from "@/components/healook/HealookSheet";
import { NowyStylSheet } from "@/components/nowy-styl/NowyStylSheet";
import { ProximaPosSheet } from "@/components/proxima-pos/ProximaPosSheet";
import { RdcCoreSheet } from "@/components/rdc-core/RdcCoreSheet";
import { TrididSheet } from "@/components/tridid/TrididSheet";
import { WorkshopsSheet } from "@/components/workshops/WorkshopsSheet";
import { WorldlineSheet } from "@/components/worldline/WorldlineSheet";
import { chapters, type Chapter } from "@/config/sheets";
import type { Locale } from "@/i18n/routing";

type PortfolioProps = Readonly<{
  locale: Locale;
}>;

// The sheet of every chapter. Their order comes from the list of chapters alone.
const chapterSheets = {
  freelance: FreelanceSheet,
  "nowy-styl": NowyStylSheet,
  worldline: WorldlineSheet,
  tridid: TrididSheet,
  "rdc-core": RdcCoreSheet,
  "proxima-pos": ProximaPosSheet,
  healook: HealookSheet,
  workshops: WorkshopsSheet,
  education: EducationSheet,
} satisfies Record<Chapter, (props: PortfolioProps) => ReactNode | Promise<ReactNode>>;

/** The sheets of the CV, one chapter after another. */
export async function Portfolio({ locale }: PortfolioProps) {
  const t = await getTranslations({ locale, namespace: "Sheet" });

  return (
    <section aria-label={t("portfolio")} className="overflow-clip pb-[max(10vh,var(--room-below,0px))] print:pb-[10vh]">
      {chapters.map((chapter) => {
        const ChapterSheet = chapterSheets[chapter];

        return <ChapterSheet key={chapter} locale={locale} />;
      })}
    </section>
  );
}
