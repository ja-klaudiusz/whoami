/** The chapters of the CV, in the order of their sheets under the cover. */
export const chapters = [
  "freelance",
  "nowy-styl",
  "worldline",
  "tridid",
  "rdc-core",
  "proxima-pos",
  "healook",
  "workshops",
  "education",
] as const;

export type Chapter = (typeof chapters)[number];

/** What each chapter is, as the rail of its sheet names it. */
export const chapterKinds = {
  freelance: "career",
  "nowy-styl": "career",
  worldline: "career",
  tridid: "project",
  "rdc-core": "project",
  "proxima-pos": "project",
  healook: "project",
  workshops: "education",
  education: "education",
} as const satisfies Record<Chapter, "career" | "project" | "education">;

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
