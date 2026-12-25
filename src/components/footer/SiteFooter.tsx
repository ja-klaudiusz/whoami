import classNames from "classnames";
import { getTranslations } from "next-intl/server";
import { LuArrowUpRight, LuCodeXml, LuDownload, LuGithub, LuLinkedin } from "react-icons/lu";

import { Assembly } from "@/assembly";
import { footerScenario, footerStep, markInks } from "@/components/footer/footerScenario";
import { misregisteredClasses } from "@/components/print/misregistration";
import { Swatches } from "@/components/print/Swatches";
import { consentCardId } from "@/config/analytics";
import type { Locale } from "@/i18n/routing";

const networks = [
  { network: "linkedin", Icon: LuLinkedin },
  { network: "github", Icon: LuGithub },
] as const;

/**
 * Each ink of the mark, from the bottom one up: where it sits in the 40 × 22 picture, and the
 * unseen path its cursor pulls it along, which ends at its tip.
 */
const marks = {
  yellow: { x: 22, path: "M38 21 Q20 20 23 2" },
  magenta: { x: 12, path: "M27 21 Q9 18 13 2" },
  cyan: { x: 2, path: "M2 21 Q-4 14 3 2" },
} as const;

const inkFillClasses = {
  yellow: "fill-yellow",
  magenta: "fill-magenta",
  cyan: "fill-cyan",
} as const;

const externalLinkProps = { target: "_blank", rel: "noopener noreferrer" } as const;

type SiteFooterProps = Readonly<{ locale: Locale }>;

/** The closing links of the home page, under the last sheet, assembled by cursors like a sheet. */
export async function SiteFooter({ locale }: SiteFooterProps) {
  const t = await getTranslations({ locale });
  const tCursors = await getTranslations({ locale, namespace: "Cursors" });

  return (
    <footer className="min-h-72 overflow-clip bg-light-ink text-light-paper dark:bg-paper print:hidden">
      <Assembly scenario={footerScenario} cursorLabel={(role) => tCursors(role)} className="mx-auto w-sheet">
        <div {...footerStep("paper")} className="assembling:invisible assembling:animate-reveal">
          <div
            className={classNames(
              "grid grid-cols-[1.14fr_1fr] items-center gap-[8%] py-16",
              "compact:grid-cols-1 compact:gap-9 compact:py-10",
            )}
          >
            <div className="@container">
              <div className="flex items-center gap-[0.32em] text-[13cqw]">
                <h2
                  {...footerStep("title")}
                  className={classNames(
                    "font-display leading-none tracking-[-0.012em] uppercase",
                    "[--shift:0.014em]",
                    misregisteredClasses,
                  )}
                >
                  {t("Footer.title")}
                </h2>
                <svg aria-hidden="true" viewBox="0 0 40 22" className="w-[1.32em]">
                  {markInks.map((ink) => (
                    <path key={ink} {...footerStep(ink)} d={marks[ink].path} fill="none" />
                  ))}
                  {markInks.map((ink) => (
                    <path
                      key={ink}
                      data-mark={ink}
                      transform={`translate(${marks[ink].x} 1)`}
                      d="M1 1 16 13 9.5 13.5 5 19Z"
                      className={classNames("stroke-light-ink", inkFillClasses[ink])}
                      strokeWidth="1.25"
                    />
                  ))}
                </svg>
              </div>
              <p
                {...footerStep("description")}
                className="mt-5 max-w-[64ch] text-[19px]/[1.4] tracking-[-0.02em] text-pretty compact:text-base/[1.4]"
              >
                {t("Footer.description")}
              </p>
              <a
                {...externalLinkProps}
                {...footerStep("source")}
                href={t("Footer.repository")}
                className={classNames(
                  "mt-6 inline-flex min-h-12 items-center gap-3 px-5",
                  "font-semibold",
                  "bg-yellow text-on-yellow",
                  "focus-visible:outline-white",
                  "pointed:bg-white",
                  "compact:min-h-11 compact:px-4 compact:text-[15px]",
                )}
              >
                <LuCodeXml size={21} aria-hidden="true" />
                <span {...footerStep("source-label")}>{t("Footer.source")}</span>
                <LuArrowUpRight size={18} aria-hidden="true" />
              </a>
            </div>
            <div {...footerStep("profiles")} className="divide-y divide-white/40 border-y border-white/40">
              {networks.map(({ network, Icon }) => (
                <a
                  key={network}
                  {...externalLinkProps}
                  {...footerStep(network)}
                  href={t(`ProfilePage.links.${network}`)}
                  className={classNames(
                    "group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 py-6",
                    "focus-visible:outline-yellow",
                    "pointed:text-yellow",
                    "compact:py-4",
                  )}
                >
                  <Icon size={24} aria-hidden="true" />
                  <span className="text-xl/[1.2] font-medium compact:text-lg/[1.2]">{t(`Footer.${network}`)}</span>
                  {/* Unseen in the grid, it parts the network from its address in the name of the link. */}{" "}
                  <LuArrowUpRight
                    size={24}
                    aria-hidden="true"
                    className={classNames(
                      "motion-safe:transition-transform",
                      "motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1",
                    )}
                  />
                  <span className="col-start-2 font-mono text-[13px] compact:text-xs">
                    {t(`Cv.networks.${network}`)}
                  </span>
                </a>
              ))}
            </div>
          </div>
          <div
            className={classNames(
              "relative grid min-h-18 grid-cols-[1fr_auto_1fr] items-center gap-3",
              "font-mono text-xs font-medium uppercase",
              "compact:min-h-16 compact:grid-cols-[1fr_auto] compact:text-[10px]",
            )}
          >
            <i {...footerStep("rule")} aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-white/40" />
            <div className="flex flex-wrap items-center gap-x-6">
              <span {...footerStep("credit")}>
                {/* The year of the build, since the pages are exported once and served as they are. */}
                {t("Footer.copyright", { year: new Date().getUTCFullYear(), name: t("Site.name") })}
              </span>
              {/* The card that asks for consent opens again from here, with no script of its own.
                  Without scripts nothing is measured, so there is nothing to choose. */}
              <button
                {...footerStep("consent")}
                type="button"
                popoverTarget={consentCardId}
                className={classNames(
                  "min-h-11 cursor-pointer uppercase",
                  "noscript:hidden",
                  "focus-visible:outline-yellow",
                  "pointed:text-yellow",
                )}
              >
                {t("Consent.settings")}
              </button>
            </div>
            <div {...footerStep("swatches")} className="compact:hidden">
              <Swatches withKey={false} />
            </div>
            <a
              {...footerStep("download")}
              href={t("Cv.pdf")}
              download
              className={classNames(
                "flex min-h-11 items-center gap-2 justify-self-end",
                "focus-visible:outline-yellow",
                "pointed:text-yellow",
              )}
            >
              {t("Footer.download")}
              <LuDownload size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </Assembly>
    </footer>
  );
}
