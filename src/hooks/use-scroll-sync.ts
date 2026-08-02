"use client";

import { useCallback, useRef } from "react";

/**
 * Bidirectional percentage scroll sync between editor and preview containers.
 */
export function useScrollSync(enabled: boolean) {
  const lockRef = useRef(false);
  const editorRef = useRef<HTMLElement | null>(null);
  const previewRef = useRef<HTMLElement | null>(null);

  const syncFrom = useCallback(
    (source: "editor" | "preview") => {
      if (!enabled || lockRef.current) return;
      const from = source === "editor" ? editorRef.current : previewRef.current;
      const to = source === "editor" ? previewRef.current : editorRef.current;
      if (!from || !to) return;
      const maxFrom = from.scrollHeight - from.clientHeight;
      const maxTo = to.scrollHeight - to.clientHeight;
      if (maxFrom <= 0 || maxTo <= 0) return;
      const ratio = from.scrollTop / maxFrom;
      lockRef.current = true;
      to.scrollTop = ratio * maxTo;
      window.requestAnimationFrame(() => {
        lockRef.current = false;
      });
    },
    [enabled],
  );

  return { editorRef, previewRef, syncFrom };
}
