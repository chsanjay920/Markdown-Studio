"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Megaphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { getAdSenseClientId, getAdSenseSlotSidebar } from "@/lib/adsense";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface SidebarAdProps {
  collapsed?: boolean;
  className?: string;
}

function SponsorFallback() {
  return (
    <a
      href="https://vercel.com"
      target="_blank"
      rel="noopener noreferrer sponsored"
      className="group flex min-h-[220px] flex-col justify-between bg-gradient-to-b from-muted/40 to-background p-3 transition hover:from-muted/60"
    >
      <div>
        <p className="text-xs font-semibold tracking-tight text-foreground">Build & ship faster</p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          Deploy Markdown Studio on Vercel with global edge hosting and zero config.
        </p>
      </div>
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground/80 group-hover:text-foreground">
        Learn more
        <ExternalLink className="size-3" />
      </span>
    </a>
  );
}

/**
 * Sidebar advertisement slot.
 * Set NEXT_PUBLIC_ADSENSE_CLIENT and NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR to enable AdSense.
 */
export function SidebarAd({ collapsed = false, className }: SidebarAdProps) {
  const client = getAdSenseClientId();
  const slot = getAdSenseSlotSidebar();
  const enabled = Boolean(client && slot);
  const insRef = useRef<HTMLModElement>(null);
  const pushed = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled || collapsed || pushed.current || failed) return;

    let cancelled = false;
    let attempts = 0;

    const tryPush = () => {
      if (cancelled || pushed.current) return;
      attempts += 1;

      const scriptReady = Boolean(
        document.querySelector('script[src*="adsbygoogle.js"]') && window.adsbygoogle,
      );

      // Wait until AdSense script is present (loaded by AdSenseScript).
      if (!scriptReady && attempts < 40) {
        window.setTimeout(tryPush, 250);
        return;
      }

      try {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
        pushed.current = true;
      } catch {
        setFailed(true);
        return;
      }

      // If Google never fills the unit, show fallback instead of a blank box.
      window.setTimeout(() => {
        if (cancelled) return;
        const el = insRef.current;
        const filled =
          el &&
          (el.getAttribute("data-ad-status") === "filled" ||
            el.offsetHeight > 40 ||
            el.childElementCount > 0);
        if (!filled) setFailed(true);
      }, 4000);
    };

    tryPush();
    return () => {
      cancelled = true;
    };
  }, [enabled, collapsed, failed]);

  if (collapsed) return null;

  return (
    <aside
      aria-label="Advertisement"
      className={cn(
        "mx-2 mb-2 overflow-hidden rounded-xl border border-border/60 bg-muted/30",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-border/50 px-2.5 py-1.5">
        <span className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          Sponsored
        </span>
        <Megaphone className="size-3 text-muted-foreground/70" aria-hidden />
      </div>

      {enabled && !failed ? (
        <div className="min-h-[250px] w-full overflow-hidden bg-background/40 p-1">
          <ins
            ref={insRef}
            className="adsbygoogle"
            style={{ display: "block", minHeight: 250 }}
            data-ad-client={client}
            data-ad-slot={slot}
            data-ad-format="rectangle"
            data-full-width-responsive="false"
          />
        </div>
      ) : (
        <SponsorFallback />
      )}
    </aside>
  );
}
