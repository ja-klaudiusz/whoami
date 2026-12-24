import type { ReactNode } from "react";
import { LuArrowUpRight } from "react-icons/lu";

/** The look of every link on the CV. */
export const cvLinkClasses = "inline-flex items-center gap-0.5 pointed:bg-yellow pointed:text-on-yellow";

type CvExternalLinkProps = Readonly<{
  href: string;
  children: ReactNode;
}>;

/** A link out of the CV, to a profile or a project, which opens in a new tab. */
export function CvExternalLink({ href, children }: CvExternalLinkProps) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cvLinkClasses}>
      {children}
      <LuArrowUpRight aria-hidden="true" />
    </a>
  );
}
