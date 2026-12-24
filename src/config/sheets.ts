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
export const coverSheetNumber = 1;

export const sheetCount = chapters.length + coverSheetNumber;

/** The chapter whose sheet a path leads to, such as `/pl/tridid/`, or nothing for the home page. */
export function getChapterAt(pathname: string) {
  const segments = pathname.split("/");

  return chapters.find((chapter) => segments.includes(chapter));
}

/** The chapter a route names. Only the chapters have routes, so any other name is a bug. */
export function toChapter(name: string): Chapter {
  const chapter = chapters.find((each) => each === name);

  if (!chapter) throw new Error(`There is no chapter named ${name}.`);

  return chapter;
}

/** The chapter after this one, or nothing after the last. */
export function getNextChapter(chapter: Chapter): Chapter | undefined {
  return chapters[chapters.indexOf(chapter) + 1];
}

/** The first chapter lies right under the cover, so it is the sheet after the cover. */
export function getSheetNumber(chapter: Chapter) {
  return coverSheetNumber + chapters.indexOf(chapter) + 1;
}
