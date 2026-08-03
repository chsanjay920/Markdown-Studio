"use client";

import { useEffect, useRef } from "react";
import { ExternalLink, Megaphone } from "lucide-react";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface SidebarAdProps {
  collapsed?: boolean;
  className?: string;
}

/**
 * Sidebar advertisement slot.
 * Set NEXT_PUBLIC_ADSENSE_CLIENT and NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR to enable AdSense.
 * Otherwise shows a branded sponsor placeholder.
 */
export function SidebarAd({ collapsed = false, className }: SidebarAdProps) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const slot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR;
  const enabled = Boolean(client && slot);
  const pushed = useRef(false);

  useEffect(() => {
    if (!enabled || collapsed || pushed.current) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushed.current = true;
    } catch {
      // Ad blockers / missing script — keep placeholder quiet.
    }
  }, [enabled, collapsed]);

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

      {enabled ? (
        <div className="min-h-[250px] w-full p-1">
          <ins
            className="adsbygoogle"
            style={{ display: "block" }}
            data-ad-client={client}
            data-ad-slot={slot}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      ) : (
        <a
          href="https://vercel.com"
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="group flex min-h-[220px] flex-col justify-between bg-gradient-to-b from-muted/40 to-background p-3 transition hover:from-muted/60"
        >
          <div>
            <p className="text-xs font-semibold tracking-tight text-foreground">
              Build & ship faster
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              Deploy Markdown Studio on Vercel with global edge hosting and zero config.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground/80 group-hover:text-foreground">
            Learn more
            <ExternalLink className="size-3" />
          </span>
        </a>
      )}
    </aside>
  );
}
