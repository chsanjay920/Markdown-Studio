"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useUiStore } from "@/stores/ui-store";
import { useDocumentsStore } from "@/stores/documents-store";
import { useEditorStore } from "@/stores/editor-store";
import { STARTER_TEMPLATES } from "@/templates/starters";
import {
  Download,
  FilePlus,
  FileText,
  Focus,
  Maximize2,
  Moon,
  Settings,
  Sparkles,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";

export function CommandPalette() {
  const open = useUiStore((s) => s.commandPaletteOpen);
  const setOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const setExportDialogOpen = useUiStore((s) => s.setExportDialogOpen);
  const setAiPanelOpen = useUiStore((s) => s.setAiPanelOpen);
  const summaries = useDocumentsStore((s) => s.summaries);
  const createDocument = useDocumentsStore((s) => s.createDocument);
  const refresh = useDocumentsStore((s) => s.refresh);
  const setZenMode = useEditorStore((s) => s.setZenMode);
  const setFocusMode = useEditorStore((s) => s.setFocusMode);
  const { setTheme } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const recent = useMemo(() => summaries.slice(0, 8), [summaries]);

  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Command palette" description="Quick actions">
      <CommandInput placeholder="Type a command or search…" value={query} onValueChange={setQuery} />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Actions">
          <CommandItem
            onSelect={() =>
              run(() => {
                void createDocument().then((doc) => router.push(`/editor/${doc.id}`));
              })
            }
          >
            <FilePlus className="size-4" />
            New document
          </CommandItem>
          <CommandItem onSelect={() => run(() => setExportDialogOpen(true))}>
            <Download className="size-4" />
            Export PDF
          </CommandItem>
          <CommandItem onSelect={() => run(() => router.push("/templates"))}>
            <Sparkles className="size-4" />
            Browse templates
          </CommandItem>
          <CommandItem onSelect={() => run(() => router.push("/settings"))}>
            <Settings className="size-4" />
            Open settings
          </CommandItem>
          <CommandItem onSelect={() => run(() => setAiPanelOpen(true))}>
            <Sparkles className="size-4" />
            AI assistant
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="View">
          <CommandItem onSelect={() => run(() => setZenMode(true))}>
            <Maximize2 className="size-4" />
            Zen mode
          </CommandItem>
          <CommandItem onSelect={() => run(() => setFocusMode(true))}>
            <Focus className="size-4" />
            Focus mode
          </CommandItem>
          <CommandItem onSelect={() => run(() => setTheme("light"))}>
            <Sun className="size-4" />
            Light theme
          </CommandItem>
          <CommandItem onSelect={() => run(() => setTheme("dark"))}>
            <Moon className="size-4" />
            Dark theme
          </CommandItem>
        </CommandGroup>
        {recent.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Recent documents">
              {recent.map((doc) => (
                <CommandItem
                  key={doc.id}
                  value={`${doc.title} ${doc.id}`}
                  onSelect={() => run(() => router.push(`/editor/${doc.id}`))}
                >
                  <FileText className="size-4" />
                  {doc.title}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
        <CommandSeparator />
        <CommandGroup heading="Templates">
          {STARTER_TEMPLATES.slice(0, 6).map((t) => (
            <CommandItem
              key={t.id}
              value={`template ${t.name}`}
              onSelect={() =>
                run(() => {
                  void createDocument({
                    title: t.name,
                    content: t.content,
                    themeId: t.themeId,
                  }).then((doc) => router.push(`/editor/${doc.id}`));
                })
              }
            >
              <Sparkles className="size-4" />
              {t.name}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
