import { NotFoundPage } from "@/components/NotFoundPage";
import { RootDocument } from "@/components/RootDocument";
import { getNotFoundMetadata } from "@/i18n/metadata";

export { viewport } from "@/config/viewport";

// Each language has a root layout of its own, so the page of an unknown address brings the whole
// document itself: https://nextjs.org/docs/app/api-reference/file-conventions/not-found#global-not-foundjs-experimental
export function generateMetadata() {
  return getNotFoundMetadata();
}

export default function GlobalNotFound() {
  return (
    <RootDocument locale="en">
      <NotFoundPage />
    </RootDocument>
  );
}
