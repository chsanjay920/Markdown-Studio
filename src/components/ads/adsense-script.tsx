"use client";

import Script from "next/script";

function normalizeClientId(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes("xxxx")) return undefined;
  if (trimmed.startsWith("ca-pub-")) return trimmed;
  if (trimmed.startsWith("pub-")) return `ca-${trimmed}`;
  return trimmed;
}

/** Loads Google AdSense only when a client ID is configured. */
export function AdSenseScript() {
  const client = normalizeClientId(process.env.NEXT_PUBLIC_ADSENSE_CLIENT);
  if (!client) return null;

  return (
    <Script
      id="adsense"
      async
      strategy="afterInteractive"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`}
      crossOrigin="anonymous"
    />
  );
}
