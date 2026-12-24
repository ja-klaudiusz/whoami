import { useAddressPath } from "@/hooks/useAddressPath";

/** The entry whose page the address leads to, or nothing when none of them does. */
export function useAddressEntry<Entry extends Readonly<{ href: string }>>(entries: readonly Entry[]) {
  const addressPath = useAddressPath();

  return entries.find((entry) => entry.href === addressPath);
}
