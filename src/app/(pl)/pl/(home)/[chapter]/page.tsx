import { ProfilePageJsonLd } from "@/components/ProfilePageJsonLd";
import { chapters, toChapter } from "@/config/sheets";
import { getChapterMetadata } from "@/i18n/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return chapters.map((chapter) => ({ chapter }));
}

export async function generateMetadata({ params }: PageProps<"/pl/[chapter]">) {
  return getChapterMetadata("pl", toChapter((await params).chapter));
}

// The sheet itself is in the layout; the page names its address.
export default async function Page({ params }: PageProps<"/pl/[chapter]">) {
  return <ProfilePageJsonLd locale="pl" href={`/${toChapter((await params).chapter)}`} />;
}
