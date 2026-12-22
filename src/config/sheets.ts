/** The chapters of the CV, in the order of their sheets under the cover. */
export const chapters = ["freelance", "nowy-styl", "worldline"] as const;

export type Chapter = (typeof chapters)[number];

/** The cover counts as the first sheet of the set. */
export const sheetCount = chapters.length + 1;

/** The chapter after this one, or nothing after the last. */
export function getNextChapter(chapter: Chapter): Chapter | undefined {
  return chapters[chapters.indexOf(chapter) + 1];
}

/** The first chapter lies right under the cover, so it is the second sheet. */
export function getSheetNumber(chapter: Chapter) {
  return chapters.indexOf(chapter) + 2;
}
