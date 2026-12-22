import { createNavigation } from "next-intl/navigation";

import { routing } from "@/i18n/routing";

/**
 * The paths of the pages in each language, such as `/pl/cv`. Next.js ends them with a slash in links and metadata,
 * because of `trailingSlash`. Links are `next/link` with these paths: the `Link` of next-intl reads the locale of the
 * request, which static pages do not have, and given a locale it adds a prefix to English too, which the export lacks.
 */
export const { getPathname } = createNavigation(routing);
