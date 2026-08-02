"use client";

import { AppSidebar } from "./app-sidebar";
import { AppNavbar } from "./app-navbar";
import { CommandPalette } from "./command-palette";
import { ExportDialog } from "@/features/export/export-dialog";
import { ExportQueue } from "@/features/export/export-queue";
import { useShortcuts } from "@/hooks/use-shortcuts";

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  showExport?: boolean;
  hideSidebar?: boolean;
}

export function AppShell({ children, title, showExport, hideSidebar }: AppShellProps) {
  useShortcuts();

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {!hideSidebar && <AppSidebar />}
      <div className="flex min-w-0 flex-1 flex-col">
        <AppNavbar title={title} showExport={showExport} />
        <main className="min-h-0 flex-1 overflow-auto">{children}</main>
      </div>
      <CommandPalette />
      <ExportDialog />
      <ExportQueue />
    </div>
  );
}
