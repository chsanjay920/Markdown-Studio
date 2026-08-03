/** Shared AdSense helpers (safe for server + client). */

export function getAdSenseClientId(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
  if (!raw || raw.includes("xxxx")) return undefined;
  if (raw.startsWith("ca-pub-")) return raw;
  if (raw.startsWith("pub-")) return `ca-${raw}`;
  return raw;
}

/** Publisher id without ca- prefix (used in ads.txt). */
export function getAdSensePublisherId(): string | undefined {
  const client = getAdSenseClientId();
  if (!client) return undefined;
  return client.replace(/^ca-/, "");
}

export function getAdSenseSlotSidebar(): string | undefined {
  const slot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR?.trim();
  if (!slot || slot.includes("xxxx") || !/^\d+$/.test(slot)) return undefined;
  return slot;
}

/** Optional meta verification content from AdSense "Meta tag" method. */
export function getAdSenseVerifyMeta(): string | undefined {
  const meta = process.env.NEXT_PUBLIC_ADSENSE_VERIFY_META?.trim();
  if (!meta) return getAdSenseClientId();
  return meta;
}
