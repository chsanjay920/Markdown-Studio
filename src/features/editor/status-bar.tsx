"use client";

import { useMemo } from "react";
import { useEditorStore } from "@/stores/editor-store";
import { computeDocumentStats, formatRelativeTime } from "@/lib/utils/text";
import { getTheme } from "@/themes";

export function EditorStatusBar() {
  const document = useEditorStore((s) => s.document);
  const dirty = useEditorStore((s) => s.dirty);
  const lastSavedAt = useEditorStore((s) => s.lastSavedAt);

  const stats = useMemo(
    () => computeDocumentStats(document?.content ?? ""),
    [document?.content],
  );

  if (!document) return null;
  const theme = getTheme(document.themeId);

  return (
    <div className="flex items-center gap-3 border-t border-border/60 bg-background/70 px-3 py-1.5 text-[11px] text-muted-foreground backdrop-blur">
      <span className={dirty ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}>
        {dirty ? "Unsaved" : "Saved"}
      </span>
      {lastSavedAt && <span>· {formatRelativeTime(lastSavedAt)}</span>}
      <span className="ml-auto" />
      <span>{stats.words.toLocaleString()} words</span>
      <span>·</span>
      <span>{stats.characters.toLocaleString()} chars</span>
      <span>·</span>
      <span>~{stats.readingTimeMinutes} min read</span>
      <span>·</span>
      <span>~{stats.estimatedPages} pages</span>
      <span>·</span>
      <span>{theme.name}</span>
    </div>
  );
}
