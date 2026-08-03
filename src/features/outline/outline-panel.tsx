"use client";

import { useEditorStore } from "@/stores/editor-store";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export function OutlinePanel() {
  const outline = useEditorStore((s) => s.outline);
  const requestScrollToLine = useEditorStore((s) => s.requestScrollToLine);

  return (
    <div className="flex h-full w-full flex-col border-l border-border/60 bg-background/95 backdrop-blur-xl max-md:fixed max-md:inset-y-0 max-md:right-0 max-md:z-40 max-md:w-[min(100%,20rem)] max-md:shadow-2xl md:w-64">
      <div className="border-b border-border/60 px-3 py-2.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Outline
      </div>
      <ScrollArea className="flex-1">
        <div className="space-y-0.5 p-2">
          {outline.length === 0 ? (
            <p className="px-2 py-4 text-xs text-muted-foreground">No headings yet.</p>
          ) : (
            outline.map((item) => (
              <button
                key={`${item.id}-${item.line}`}
                type="button"
                onClick={() => requestScrollToLine(item.line)}
                className={cn(
                  "block w-full truncate rounded-md px-2 py-1.5 text-left text-xs transition hover:bg-muted",
                  item.level === 1 && "font-semibold",
                  item.level === 2 && "pl-4 text-muted-foreground",
                  item.level === 3 && "pl-6 text-muted-foreground",
                  item.level >= 4 && "pl-8 text-muted-foreground",
                )}
              >
                {item.text || "Untitled"}
              </button>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
