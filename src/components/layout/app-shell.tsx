"use client";

import { AppSidebar } from "./app-sidebar";
import { AppNavbar } from "./app-navbar";
import { CommandPalette } from "./command-palette";
import { ExportDialog } from "@/features/export/export-dialog";
import { ExportQueue } from "@/features/export/export-queue";
import { useShortcuts } from "@/hooks/use-shortcuts";
import { useUiStore } from "@/stores/ui-store";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  showExport?: boolean;
  hideSidebar?: boolean;
}

export function AppShell({ children, title, showExport, hideSidebar }: AppShellProps) {
  useShortcuts();
  const mobileNavOpen = useUiStore((s) => s.mobileNavOpen);
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen);

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {!hideSidebar && <AppSidebar />}
      {!hideSidebar && (
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetContent side="left" className="w-[280px] p-0 sm:max-w-[280px]">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <AppSidebar mobile onNavigate={() => setMobileNavOpen(false)} />
          </SheetContent>
        </Sheet>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <AppNavbar title={title} showExport={showExport} showMenu={!hideSidebar} />
        <main id="main-content" className="min-h-0 flex-1 overflow-auto">
          {children}
        </main>
      </div>
      <CommandPalette />
      <ExportDialog />
      <ExportQueue />
    </div>
  );
}
