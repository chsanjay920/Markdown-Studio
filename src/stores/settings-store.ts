"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BrandKit, ThemeId } from "@/types";

interface SettingsState {
  /** Default theme applied to new documents. */
  defaultThemeId: ThemeId;
  /** Editor preferences */
  editorFontSize: number;
  wordWrap: boolean;
  lineNumbers: boolean;
  autosaveIntervalMs: number;
  /** Preview preferences */
  previewPageView: boolean;
  scrollSync: boolean;
  brandKit: BrandKit;
  setDefaultThemeId: (id: ThemeId) => void;
  setEditorFontSize: (size: number) => void;
  setWordWrap: (wrap: boolean) => void;
  setLineNumbers: (show: boolean) => void;
  setAutosaveIntervalMs: (ms: number) => void;
  setPreviewPageView: (on: boolean) => void;
  setScrollSync: (on: boolean) => void;
  setBrandKit: (kit: Partial<BrandKit>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      defaultThemeId: "modern",
      editorFontSize: 14,
      wordWrap: true,
      lineNumbers: true,
      autosaveIntervalMs: 3000,
      previewPageView: false,
      scrollSync: true,
      brandKit: {
        companyName: "",
        logoDataUrl: null,
        primaryColor: "#4f46e5",
        showLogoOnCover: true,
      },
      setDefaultThemeId: (defaultThemeId) => set({ defaultThemeId }),
      setEditorFontSize: (editorFontSize) => set({ editorFontSize }),
      setWordWrap: (wordWrap) => set({ wordWrap }),
      setLineNumbers: (lineNumbers) => set({ lineNumbers }),
      setAutosaveIntervalMs: (autosaveIntervalMs) => set({ autosaveIntervalMs }),
      setPreviewPageView: (previewPageView) => set({ previewPageView }),
      setScrollSync: (scrollSync) => set({ scrollSync }),
      setBrandKit: (kit) => set((state) => ({ brandKit: { ...state.brandKit, ...kit } })),
    }),
    { name: "markdown-studio-settings" },
  ),
);
