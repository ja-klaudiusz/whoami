/** Reads the ID of a Google Tag Manager container, which could be anything. */
export function parseContainerId(value: string | undefined) {
  const id = value?.trim();

  return id && /^GTM-[A-Z0-9]+$/.test(id) ? id : undefined;
}

/**
 * The container that measures every address of the site, given to the build, which inlines it
 * into the scripts. A build without it still asks, but loads nothing:
 * https://nextjs.org/docs/app/guides/environment-variables#bundling-environment-variables-for-the-browser
 */
export const containerId = parseContainerId(process.env.NEXT_PUBLIC_GTM_ID);

/** Where the browser remembers the choice of the visitor. Nothing is stored before they choose. */
export const consentStorageKey = "analytics-consent";

/** How long the choice counts. */
export const consentDays = 180;

/** The card that asks for consent, which the footer opens again. */
export const consentCardId = "consent";
