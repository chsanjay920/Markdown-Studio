"use client";

import { create } from "zustand";
import { nanoid } from "nanoid";
import type { DocumentRecord, DocumentSummary, ThemeId } from "@/types";
import {
  deleteDocument as dbDeleteDocument,
  getDocument,
  listDocumentSummaries,
  saveDocument,
} from "@/lib/storage/db";
import { createDefaultExportSettings, createDefaultTypography } from "@/lib/defaults";

interface DocumentsState {
  summaries: DocumentSummary[];
  loaded: boolean;
  refresh: () => Promise<void>;
  createDocument: (options?: {
    title?: string;
    content?: string;
    themeId?: ThemeId;
  }) => Promise<DocumentRecord>;
  duplicateDocument: (id: string) => Promise<DocumentRecord | null>;
  deleteDocument: (id: string) => Promise<void>;
  togglePinned: (id: string) => Promise<void>;
  renameDocument: (id: string, title: string) => Promise<void>;
}

export const useDocumentsStore = create<DocumentsState>()((set, get) => ({
  summaries: [],
  loaded: false,

  refresh: async () => {
    const summaries = await listDocumentSummaries();
    set({ summaries, loaded: true });
  },

  createDocument: async ({ title, content, themeId } = {}) => {
    const now = Date.now();
    let resolvedTheme = themeId;
    if (!resolvedTheme && typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("markdown-studio-settings");
        if (raw) {
          const parsed = JSON.parse(raw) as { state?: { defaultThemeId?: ThemeId } };
          resolvedTheme = parsed.state?.defaultThemeId;
        }
      } catch {
        // ignore
      }
    }
    const doc: DocumentRecord = {
      id: nanoid(12),
      title: title ?? "Untitled document",
      content: content ?? "",
      themeId: resolvedTheme ?? "modern",
      typography: createDefaultTypography(resolvedTheme),
      exportSettings: createDefaultExportSettings(),
      customCss: "",
      createdAt: now,
      updatedAt: now,
      pinned: false,
    };
    await saveDocument(doc);
    await get().refresh();
    return doc;
  },

  duplicateDocument: async (id) => {
    const original = await getDocument(id);
    if (!original) return null;
    const now = Date.now();
    const copy: DocumentRecord = {
      ...original,
      id: nanoid(12),
      title: `${original.title} (copy)`,
      createdAt: now,
      updatedAt: now,
      pinned: false,
    };
    await saveDocument(copy);
    await get().refresh();
    return copy;
  },

  deleteDocument: async (id) => {
    await dbDeleteDocument(id);
    await get().refresh();
  },

  togglePinned: async (id) => {
    const doc = await getDocument(id);
    if (!doc) return;
    await saveDocument({ ...doc, pinned: !doc.pinned });
    await get().refresh();
  },

  renameDocument: async (id, title) => {
    const doc = await getDocument(id);
    if (!doc) return;
    await saveDocument({ ...doc, title, updatedAt: Date.now() });
    await get().refresh();
  },
}));
