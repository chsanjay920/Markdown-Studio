"use client";

import { useEffect, useRef } from "react";
import { useEditorStore } from "@/stores/editor-store";
import { useSettingsStore } from "@/stores/settings-store";

/**
 * Autosaves the active document on a debounce interval and takes periodic
 * automatic snapshots for recovery.
 */
export function useAutosave(): void {
  const dirty = useEditorStore((s) => s.dirty);
  const document = useEditorStore((s) => s.document);
  const save = useEditorStore((s) => s.save);
  const takeSnapshot = useEditorStore((s) => s.takeSnapshot);
  const intervalMs = useSettingsStore((s) => s.autosaveIntervalMs);
  const lastSnapshotRef = useRef(0);

  useEffect(() => {
    if (!dirty || !document) return;
    const id = window.setTimeout(() => {
      void (async () => {
        await save();
        const now = Date.now();
        if (now - lastSnapshotRef.current > 60_000) {
          lastSnapshotRef.current = now;
          await takeSnapshot("Autosave", true);
        }
      })();
    }, intervalMs);
    return () => window.clearTimeout(id);
  }, [dirty, document, intervalMs, save, takeSnapshot]);

  // Warn on unload with unsaved changes.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!useEditorStore.getState().dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);
}
