"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import type {
  DocumentRecord,
  ExportSettings,
  OutlineItem,
  ThemeId,
  TypographySettings,
} from "@/types";
import {
  getDocument,
  pruneAutomaticSnapshots,
  saveDocument,
  saveSnapshot,
} from "@/lib/storage/db";

export type EditorViewMode = "split" | "editor" | "preview";

interface OpenTab {
  id: string;
  title: string;
}

interface EditorState {
  /** Currently loaded document (null while loading). */
  document: DocumentRecord | null;
  /** Unsaved changes flag. */
  dirty: boolean;
  lastSavedAt: number | null;
  /** Multi-document tabs. */
  tabs: OpenTab[];
  viewMode: EditorViewMode;
  zenMode: boolean;
  focusMode: boolean;
  outline: OutlineItem[];
  /** Line the editor should scroll to (set by outline navigation). */
  scrollToLine: number | null;
  presentationMode: boolean;
  readingMode: boolean;

  loadDocument: (id: string) => Promise<DocumentRecord | null>;
  closeDocument: () => void;
  setContent: (content: string) => void;
  setTitle: (title: string) => void;
  setThemeId: (themeId: ThemeId) => void;
  setTypography: (typography: Partial<TypographySettings>) => void;
  setExportSettings: (settings: Partial<ExportSettings>) => void;
  setCustomCss: (css: string) => void;
  save: () => Promise<void>;
  takeSnapshot: (label: string, automatic: boolean) => Promise<void>;
  restoreContent: (content: string) => void;

  openTab: (tab: OpenTab) => void;
  closeTab: (id: string) => void;
  setViewMode: (mode: EditorViewMode) => void;
  setZenMode: (on: boolean) => void;
  setFocusMode: (on: boolean) => void;
  setOutline: (outline: OutlineItem[]) => void;
  requestScrollToLine: (line: number) => void;
  clearScrollRequest: () => void;
  setPresentationMode: (on: boolean) => void;
  setReadingMode: (on: boolean) => void;
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      document: null,
      dirty: false,
      lastSavedAt: null,
      tabs: [],
      viewMode: "split",
      zenMode: false,
      focusMode: false,
      outline: [],
      scrollToLine: null,
      presentationMode: false,
      readingMode: false,

      loadDocument: async (id) => {
        const doc = await getDocument(id);
        if (!doc) {
          set({ document: null });
          return null;
        }
        set({ document: doc, dirty: false, lastSavedAt: doc.updatedAt });
        get().openTab({ id: doc.id, title: doc.title });
        return doc;
      },

      closeDocument: () => set({ document: null, dirty: false, outline: [] }),

      setContent: (content) =>
        set((state) =>
          state.document ? { document: { ...state.document, content }, dirty: true } : state,
        ),

      setTitle: (title) =>
        set((state) => {
          if (!state.document) return state;
          return {
            document: { ...state.document, title },
            dirty: true,
            tabs: state.tabs.map((t) => (t.id === state.document?.id ? { ...t, title } : t)),
          };
        }),

      setThemeId: (themeId) =>
        set((state) =>
          state.document ? { document: { ...state.document, themeId }, dirty: true } : state,
        ),

      setTypography: (typography) =>
        set((state) =>
          state.document
            ? {
                document: {
                  ...state.document,
                  typography: { ...state.document.typography, ...typography },
                },
                dirty: true,
              }
            : state,
        ),

      setExportSettings: (settings) =>
        set((state) =>
          state.document
            ? {
                document: {
                  ...state.document,
                  exportSettings: { ...state.document.exportSettings, ...settings },
                },
                dirty: true,
              }
            : state,
        ),

      setCustomCss: (customCss) =>
        set((state) =>
          state.document ? { document: { ...state.document, customCss }, dirty: true } : state,
        ),

      save: async () => {
        const { document, dirty } = get();
        if (!document || !dirty) return;
        const updated = { ...document, updatedAt: Date.now() };
        await saveDocument(updated);
        set({ document: updated, dirty: false, lastSavedAt: updated.updatedAt });
      },

      takeSnapshot: async (label, automatic) => {
        const { document } = get();
        if (!document) return;
        await saveSnapshot({
          id: nanoid(12),
          documentId: document.id,
          content: document.content,
          title: document.title,
          createdAt: Date.now(),
          label,
          automatic,
        });
        if (automatic) await pruneAutomaticSnapshots(document.id);
      },

      restoreContent: (content) =>
        set((state) =>
          state.document ? { document: { ...state.document, content }, dirty: true } : state,
        ),

      openTab: (tab) =>
        set((state) => {
          if (state.tabs.some((t) => t.id === tab.id)) {
            return { tabs: state.tabs.map((t) => (t.id === tab.id ? tab : t)) };
          }
          return { tabs: [...state.tabs, tab].slice(-8) };
        }),

      closeTab: (id) => set((state) => ({ tabs: state.tabs.filter((t) => t.id !== id) })),

      setViewMode: (viewMode) => set({ viewMode }),
      setZenMode: (zenMode) => set({ zenMode }),
      setFocusMode: (focusMode) => set({ focusMode }),
      setOutline: (outline) => set({ outline }),
      requestScrollToLine: (line) => set({ scrollToLine: line }),
      clearScrollRequest: () => set({ scrollToLine: null }),
      setPresentationMode: (presentationMode) => set({ presentationMode }),
      setReadingMode: (readingMode) => set({ readingMode }),
    }),
    {
      name: "markdown-studio-editor",
      partialize: (state) => ({ tabs: state.tabs, viewMode: state.viewMode }),
    },
  ),
);
