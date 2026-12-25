import { consentDays, consentStorageKey } from "@/config/analytics";

export const consents = ["granted", "denied"] as const;

export type Consent = (typeof consents)[number];

const dayMilliseconds = 24 * 60 * 60 * 1000;

/** The choice the visitor made on this device, while it counts. Consent is never assumed. */
export function readConsent(): Consent | undefined {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(consentStorageKey) ?? "null");

    if (typeof saved !== "object" || saved === null || !("consent" in saved) || !("until" in saved)) return;
    if (typeof saved.until !== "number" || saved.until <= Date.now()) return;

    return consents.find((consent) => consent === saved.consent);
  } catch {
    // Storage is blocked, or holds something else: the visitor has not chosen.
  }
}

/** The choice as the storage keeps it, with the moment it stops counting. */
export function serializeConsent(consent: Consent) {
  return JSON.stringify({ consent, until: Date.now() + consentDays * dayMilliseconds });
}

/** Keeps the choice for as long as it counts. */
export function saveConsent(consent: Consent) {
  try {
    localStorage.setItem(consentStorageKey, serializeConsent(consent));
  } catch {
    // Storage is blocked or full: the choice lasts as long as the page.
  }
}
