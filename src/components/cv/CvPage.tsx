import classNames from "classnames";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LuArrowUpRight, LuDownload } from "react-icons/lu";

import { CvEntry, cvColumnsClasses } from "@/components/cv/CvEntry";
import { CvExternalLink, cvLinkClasses } from "@/components/cv/CvExternalLink";
import { CvPaper } from "@/components/cv/CvPaper";
import { CvPortrait } from "@/components/cv/CvPortrait";
import { CvSection } from "@/components/cv/CvSection";
import { CvStudies } from "@/components/cv/CvStudies";
import { PrintButton } from "@/components/cv/PrintButton";
import { misregisteredClasses } from "@/components/print/misregistration";
import { RegisterMark } from "@/components/print/RegisterMark";
import { SiteHeader } from "@/components/SiteHeader";
import { siteUrl } from "@/config/site";
import { getPagePath } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type messages from "@/messages/en.json";
import { formatSheetNumber } from "@/utils/format";

const jobs = ["worldline", "nowy-styl", "freelance"] as const;
/** The projects with sites of their own; the one in progress has none yet. */
const linkedProjects = ["proxima-pos", "rdc-core", "tridid"] as const;
const projects = ["healook", ...linkedProjects] as const;
const networks = ["linkedin", "github"] as const;

type Project = (typeof projects)[number];
type LinkedProject = (typeof linkedProjects)[number];
type Cv = (typeof messages)["Cv"];
type Details = (typeof messages)["Chapters"]["education"]["details"];

const actionClasses = classNames(
  "inline-flex min-h-11 items-center justify-center gap-2.25",
  "border border-ink px-4",
  "text-sm/[1.1] font-semibold tracking-[-0.02em]",
  "pointed:bg-yellow pointed:text-on-yellow",
  "compact-screen:w-11 compact-screen:px-0",
);

function isLinked(project: Project): project is LinkedProject {
  return (linkedProjects as readonly Project[]).includes(project);
}

type CvPageProps = Readonly<{
  locale: Locale;
}>;

/** The CV on two A4 sheets. The browser and the PDF script print this same page. */
export async function CvPage({ locale }: CvPageProps) {
  const t = await getTranslations({ locale });
  const name = t("Site.name");
  const email = t("Cv.email");
  const pdf = t("Cv.pdf");
  // The last lines of the CV, under its sections.
  const notes = [
    { label: t("Cv.languages"), value: t("Cv.languageLevel") },
    { label: t("Cv.interests"), value: t("Cv.interestList") },
  ];

  return (
    <>
      <SiteHeader locale={locale} href="/cv" />
      <main
        className={classNames(
          "mx-auto w-[min(210mm,100%-var(--spacing-gutter)*2)] pt-3.5 pb-13",
          // On a wide screen the sheets are 850px wide, scaled up from the 210mm (793.7px) of A4
          // with everything on them: https://developer.mozilla.org/en-US/docs/Web/CSS/zoom
          "wide-paper:zoom-[1.071]",
          "print:w-[210mm] print:p-0 print:[page:cv] print:[print-color-adjust:exact]",
        )}
      >
        <div className="mb-4.5 flex items-center justify-between gap-3 print:hidden compact-screen:mb-3">
          <p
            className={classNames(
              "flex items-center gap-3",
              "font-mono text-xs/[1.2] font-medium uppercase",
              "compact-screen:gap-2 compact-screen:text-[11px]",
            )}
          >
            <RegisterMark className="size-5" />
            <span className="font-bold">{t("Cv.title")}</span>
            <span className="border-l border-ink pl-3 compact-screen:pl-2">{t("Cv.format")}</span>
          </p>
          <div className="flex gap-2">
            <PrintButton label={t("Cv.print")} className={classNames(actionClasses, "noscript:hidden")} />
            {/* A file of the build, not a page, so a plain link downloads it:
                https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#download */}
            <a href={pdf} download className={classNames(actionClasses, "bg-ink text-paper")}>
              <LuDownload size={18} aria-hidden="true" />
              <span className="compact-screen:sr-only">{t("Cv.download")}</span>
            </a>
          </div>
        </div>
        <div className="flex flex-col gap-10.5 print:block compact-screen:gap-7">
          <CvPaper
            label={t("Site.role")}
            page={t("Cv.page", { page: formatSheetNumber(1) })}
            author={name}
            proof={t("Cv.proof")}
          >
            <div className="mt-4.25 mb-4 flex items-center justify-between">
              <h1
                className={classNames(
                  "w-[55%]",
                  "font-display text-[74px]/[0.95] tracking-[-0.012em] uppercase",
                  "[--shift:0.014em]",
                  misregisteredClasses,
                  "print:text-shadow-none",
                  "compact-screen:text-[10vw]",
                )}
              >
                {name}
              </h1>
              <CvPortrait className="h-auto w-[35%] compact-screen:w-[39%]" />
            </div>
            <address
              aria-label={t("Cv.contact")}
              className={classNames(
                "flex flex-wrap items-center justify-between gap-x-1.25 gap-y-1.5",
                "border-y border-ink py-2.5",
                "text-[12px] font-semibold tracking-[-0.022em] not-italic",
                "compact-screen:justify-start compact-screen:gap-x-4.5",
              )}
            >
              <a href={t("Cv.emailHref")} className={cvLinkClasses}>
                {email}
              </a>
              {/* The full address, so the link leads to the portfolio from the PDF too. */}
              <Link href={new URL(getPagePath(locale), siteUrl).href} className={cvLinkClasses}>
                {t("Cv.website")}
                <LuArrowUpRight aria-hidden="true" />
              </Link>
              {networks.map((network) => (
                <CvExternalLink key={network} href={t(`ProfilePage.links.${network}`)}>
                  {t(`Cv.networks.${network}`)}
                </CvExternalLink>
              ))}
            </address>
            <p className={classNames("mt-3.5 mb-0.5", "text-[15px]/[1.35] tracking-[-0.021em] text-pretty")}>
              {t("Cv.profile")}
            </p>
            <CvSection number={1} title={t("Cv.experience")}>
              <div className="divide-y divide-divider">
                {jobs.map((job) => (
                  <CvEntry
                    key={job}
                    period={t(`Chapters.${job}.period`)}
                    title={t(`Chapters.${job}.name`)}
                    role={t(`Cv.jobs.${job}.role`)}
                    texts={t.raw(`Cv.jobs.${job}.texts`) as Cv["jobs"][typeof job]["texts"]}
                    tools={t(`Cv.jobs.${job}.tools`)}
                  />
                ))}
              </div>
            </CvSection>
            <CvSection number={2} title={t("Cv.skills")}>
              <dl className="mb-3.5 divide-y divide-divider">
                {(t.raw("Cv.competencies") as Cv["competencies"]).map(({ label, value }) => (
                  <div key={label} className={classNames(cvColumnsClasses, "py-1.25 text-[12px]")}>
                    <dt className="font-semibold compact-screen:mb-0.75">{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </CvSection>
          </CvPaper>
          <CvPaper
            label={name}
            page={t("Cv.page", { page: formatSheetNumber(2) })}
            author={email}
            proof={t("Cv.proof")}
          >
            <CvSection number={3} title={t("Cv.projects")}>
              <div className="divide-y divide-divider">
                {projects.map((project) => {
                  const projectName = t(`Chapters.${project}.name`);

                  return (
                    <CvEntry
                      key={project}
                      period={t(`Chapters.${project}.period`)}
                      title={
                        isLinked(project) ? (
                          <CvExternalLink href={t(`Chapters.${project}.url`)}>{projectName}</CvExternalLink>
                        ) : (
                          projectName
                        )
                      }
                      role={t(`Cv.work.${project}.role`)}
                      texts={[t(`Cv.work.${project}.text`)]}
                      tools={t(`Chapters.${project}.tools`)}
                    />
                  );
                })}
              </div>
            </CvSection>
            <CvSection number={4} title={t("Chapters.education.details.label")}>
              <div className="mt-3.5 mb-2.5 grid grid-cols-2 gap-7 compact-screen:grid-cols-1 compact-screen:gap-3.5">
                <CvStudies
                  label={t("Chapters.education.details.studies")}
                  rows={t.raw("Chapters.education.details.degrees") as Details["degrees"]}
                />
                <CvStudies
                  label={t("Chapters.education.details.training")}
                  rows={t.raw("Chapters.education.details.courses") as Details["courses"]}
                  isDense
                />
              </div>
              <div className="border-t border-divider">
                <CvEntry
                  period={t("Chapters.workshops.period")}
                  title={t("Cv.workshopTitle")}
                  texts={[t("Cv.workshop")]}
                />
              </div>
            </CvSection>
            <dl className="my-3.5 border-t border-ink pt-1.75 text-[12px]">
              {notes.map(({ label, value }) => (
                <div key={label} className={classNames(cvColumnsClasses, "items-center py-1")}>
                  <dt className="font-mono text-[11px]/[1.35] font-bold uppercase compact-screen:mb-1.75">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </CvPaper>
        </div>
      </main>
    </>
  );
}
