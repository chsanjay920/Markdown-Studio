"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useEditorStore } from "@/stores/editor-store";
import { cn } from "@/lib/utils";

export function DocumentTabs() {
  const tabs = useEditorStore((s) => s.tabs);
  const closeTab = useEditorStore((s) => s.closeTab);
  const document = useEditorStore((s) => s.document);
  const pathname = usePathname();
  const router = useRouter();

  if (tabs.length === 0) return null;

  return (
    <div className="flex items-center gap-1 overflow-x-auto border-b border-border/60 bg-muted/20 px-2 py-1.5">
      {tabs.map((tab) => {
        const active = document?.id === tab.id || pathname.includes(tab.id);
        return (
          <div
            key={tab.id}
            className={cn(
              "group flex max-w-[180px] items-center gap-1 rounded-md border px-2 py-1 text-xs transition-colors",
              active
                ? "border-border bg-background text-foreground shadow-sm"
                : "border-transparent text-muted-foreground hover:bg-background/60",
            )}
          >
            <Link href={`/editor/${tab.id}`} className="truncate font-medium">
              {tab.title || "Untitled"}
            </Link>
            <button
              type="button"
              className="rounded p-0.5 opacity-0 transition group-hover:opacity-100 hover:bg-muted"
              aria-label="Close tab"
              onClick={(e) => {
                e.preventDefault();
                closeTab(tab.id);
                if (active) {
                  const remaining = tabs.filter((t) => t.id !== tab.id);
                  if (remaining[0]) router.push(`/editor/${remaining[0].id}`);
                  else router.push("/");
                }
              }}
            >
              <X className="size-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
