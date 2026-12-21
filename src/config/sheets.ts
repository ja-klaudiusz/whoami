/** The chapters of the CV, in the order of their sheets under the cover. */
export const chapters = ["freelance"] as const;

export type Chapter = (typeof chapters)[number];

/** The cover counts as the first sheet of the set. */
export const sheetCount = chapters.length + 1;

/** The first chapter lies right under the cover, so it is the second sheet. */
export function getSheetNumber(chapter: Chapter) {
  return chapters.indexOf(chapter) + 2;
}
