"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Command,
  Download,
  Moon,
  Plus,
  Search,
  Sun,
  Monitor,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUiStore } from "@/stores/ui-store";
import { useDocumentsStore } from "@/stores/documents-store";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImportButton } from "@/features/documents/import-button";

interface AppNavbarProps {
  title?: string;
  showExport?: boolean;
}

export function AppNavbar({ title, showExport }: AppNavbarProps) {
  const { setTheme } = useTheme();
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const setExportDialogOpen = useUiStore((s) => s.setExportDialogOpen);
  const createDocument = useDocumentsStore((s) => s.createDocument);
  const router = useRouter();

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl">
      <div className="min-w-0 flex-1">
        {title ? (
          <h1 className="truncate text-sm font-semibold tracking-tight">{title}</h1>
        ) : (
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="flex w-full max-w-md items-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-3 py-1.5 text-left text-sm text-muted-foreground transition hover:bg-muted/70"
          >
            <Search className="size-3.5" />
            <span className="flex-1">Search documents, commands…</span>
            <kbd className="hidden items-center gap-0.5 rounded border bg-background px-1.5 py-0.5 text-[10px] sm:inline-flex">
              <Command className="size-2.5" />K
            </kbd>
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <ImportButton />
        {showExport && (
          <Button type="button" size="sm" onClick={() => setExportDialogOpen(true)}>
            <Download className="size-3.5" />
            Export
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant={showExport ? "outline" : "default"}
          onClick={() => {
            void (async () => {
              const doc = await createDocument();
              toast.success("Document created");
              router.push(`/editor/${doc.id}`);
            })();
          }}
        >
          <Plus className="size-3.5" />
          New
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Theme">
              <Sun className="size-4 dark:hidden" />
              <Moon className="hidden size-4 dark:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setTheme("light")}>
              <Sun className="size-3.5" /> Light
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")}>
              <Moon className="size-3.5" /> Dark
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              <Monitor className="size-3.5" /> System
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button type="button" variant="ghost" size="icon-sm" asChild>
          <Link href="/settings" aria-label="Settings">
            <span className="sr-only">Settings</span>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
            </svg>
          </Link>
        </Button>
      </div>
    </header>
  );
}
