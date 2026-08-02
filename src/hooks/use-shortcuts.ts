"use client";

import { useEffect } from "react";
import { useUiStore } from "@/stores/ui-store";
import { useEditorStore } from "@/stores/editor-store";

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

/**
 * Global keyboard shortcuts for the app chrome (command palette, panels, modes).
 * Editor-specific shortcuts (undo/redo/search) are handled by CodeMirror.
 */
export function useShortcuts(): void {
  const toggleCommandPalette = useUiStore((s) => s.toggleCommandPalette);
  const setExportDialogOpen = useUiStore((s) => s.setExportDialogOpen);
  const setOutlinePanelOpen = useUiStore((s) => s.setOutlinePanelOpen);
  const setVersionPanelOpen = useUiStore((s) => s.setVersionPanelOpen);
  const setAiPanelOpen = useUiStore((s) => s.setAiPanelOpen);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;

      if (meta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleCommandPalette();
        return;
      }

      if (meta && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void useEditorStore.getState().save();
        return;
      }

      if (meta && e.key.toLowerCase() === "e" && e.shiftKey) {
        e.preventDefault();
        setExportDialogOpen(true);
        return;
      }

      if (meta && e.key.toLowerCase() === "\\") {
        e.preventDefault();
        const current = useEditorStore.getState().viewMode;
        const next = current === "split" ? "editor" : current === "editor" ? "preview" : "split";
        useEditorStore.getState().setViewMode(next);
        return;
      }

      if (meta && e.key.toLowerCase() === "b" && e.shiftKey) {
        e.preventDefault();
        setOutlinePanelOpen(!useUiStore.getState().outlinePanelOpen);
        return;
      }

      if (meta && e.key.toLowerCase() === "h" && e.shiftKey) {
        e.preventDefault();
        setVersionPanelOpen(!useUiStore.getState().versionPanelOpen);
        return;
      }

      if (meta && e.key.toLowerCase() === "j" && e.shiftKey) {
        e.preventDefault();
        setAiPanelOpen(!useUiStore.getState().aiPanelOpen);
        return;
      }

      if (e.key === "Escape") {
        const editor = useEditorStore.getState();
        if (editor.zenMode) editor.setZenMode(false);
        if (editor.focusMode) editor.setFocusMode(false);
        if (editor.presentationMode) editor.setPresentationMode(false);
        if (editor.readingMode) editor.setReadingMode(false);
        useUiStore.getState().setCommandPaletteOpen(false);
        return;
      }

      // Ignore letter shortcuts while typing in form fields.
      if (isEditableTarget(e.target) && !meta) return;
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    toggleCommandPalette,
    setExportDialogOpen,
    setOutlinePanelOpen,
    setVersionPanelOpen,
    setAiPanelOpen,
  ]);
}
