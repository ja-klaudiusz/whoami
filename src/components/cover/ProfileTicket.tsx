import classNames from "classnames";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LuArrowUpRight } from "react-icons/lu";

import { coverStep } from "@/components/cover/coverScenario";
import { Swatches } from "@/components/print/Swatches";
import { getPagePath } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

const facts = ["specialisation", "frontend", "backend", "quality", "industries"] as const;

// Just above one column the profile is at its narrowest, and only fits with the letters set closer.
const rowClasses = classNames(
  "flex items-center justify-between gap-1.25",
  "min-h-[clamp(37px,3.8cqw,47px)] w-full px-[1.24em]",
  "font-mono leading-[1.4] font-medium tracking-wide whitespace-nowrap uppercase",
  "text-fluid [--fluid-text:clamp(11px,1.16cqw,14px)]",
  "compact:px-[1em] compact:[--fluid-text:clamp(10.5px,3.16cqw,14px)]",
  "narrow:[--fluid-text:10px]",
  "wide-narrow:tracking-normal",
);

const factHeightClasses = "compact:min-h-[clamp(31px,10.05cqw,45px)] compact-short:min-h-7.5";

type ProfileTicketProps = Readonly<{
  locale: Locale;
}>;

export async function ProfileTicket({ locale }: ProfileTicketProps) {
  const t = await getTranslations({ locale, namespace: "Profile" });

  return (
    <section {...coverStep("ticket")} aria-label={t("title")} className="border border-ink">
      <div {...coverStep("ticket-head")} className={classNames(rowClasses, factHeightClasses, "bg-ink text-paper")}>
        {t("title")} <Swatches withKey={false} />
      </div>
      {facts.map((fact, index) => (
        <div key={fact} className={classNames(rowClasses, factHeightClasses, { "border-t border-divider": index > 0 })}>
          <span {...coverStep(`${fact}-label`)} className="text-muted">
            {t(`${fact}.label`)}
          </span>
          <span {...coverStep(`${fact}-value`)} className="font-semibold">
            {t(`${fact}.value`)}
          </span>
        </div>
      ))}
      <Link
        href={getPagePath(locale, "/cv")}
        {...coverStep("next")}
        className={classNames(
          rowClasses,
          "border-t border-divider",
          "bg-[linear-gradient(90deg,var(--color-yellow)_var(--fill,100%),transparent_var(--fill,100%))]",
          "text-on-yellow",
          "touch-manipulation",
          "hover:bg-ink hover:bg-none hover:text-white",
          "active:translate-y-px",
          "dark:hover:text-paper",
          "compact:min-h-9.5",
        )}
      >
        <span {...coverStep("next-label")} className="font-semibold">
          {t("next.label")}
        </span>
        <span {...coverStep("next-value")} className="ml-auto font-semibold">
          {t("next.value")}
        </span>
        <LuArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </section>
  );
}
