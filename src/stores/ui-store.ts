"use client";

import { create } from "zustand";

interface UiState {
  commandPaletteOpen: boolean;
  sidebarCollapsed: boolean;
  outlinePanelOpen: boolean;
  versionPanelOpen: boolean;
  aiPanelOpen: boolean;
  exportDialogOpen: boolean;
  themePanelOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setOutlinePanelOpen: (open: boolean) => void;
  setVersionPanelOpen: (open: boolean) => void;
  setAiPanelOpen: (open: boolean) => void;
  setExportDialogOpen: (open: boolean) => void;
  setThemePanelOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>()((set) => ({
  commandPaletteOpen: false,
  sidebarCollapsed: false,
  outlinePanelOpen: false,
  versionPanelOpen: false,
  aiPanelOpen: false,
  exportDialogOpen: false,
  themePanelOpen: false,
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setOutlinePanelOpen: (outlinePanelOpen) => set({ outlinePanelOpen }),
  setVersionPanelOpen: (versionPanelOpen) => set({ versionPanelOpen }),
  setAiPanelOpen: (aiPanelOpen) => set({ aiPanelOpen }),
  setExportDialogOpen: (exportDialogOpen) => set({ exportDialogOpen }),
  setThemePanelOpen: (themePanelOpen) => set({ themePanelOpen }),
}));
