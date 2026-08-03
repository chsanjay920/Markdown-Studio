"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  BookOpen,
  History,
  ListTree,
  Palette,
  Presentation,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { EditorWorkspace } from "@/features/editor/editor-workspace";
import { OutlinePanel } from "@/features/outline/outline-panel";
import { VersionPanel } from "@/features/versions/version-panel";
import { AiAssistantPanel } from "@/features/ai/ai-panel";
import { ThemePanel } from "@/features/themes/theme-panel";
import { useEditorStore } from "@/stores/editor-store";
import { useUiStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function EditorPageClient() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const loadDocument = useEditorStore((s) => s.loadDocument);
  const document = useEditorStore((s) => s.document);
  const setTitle = useEditorStore((s) => s.setTitle);
  const setPresentationMode = useEditorStore((s) => s.setPresentationMode);
  const setReadingMode = useEditorStore((s) => s.setReadingMode);
  const presentationMode = useEditorStore((s) => s.presentationMode);
  const readingMode = useEditorStore((s) => s.readingMode);

  const outlineOpen = useUiStore((s) => s.outlinePanelOpen);
  const versionOpen = useUiStore((s) => s.versionPanelOpen);
  const aiOpen = useUiStore((s) => s.aiPanelOpen);
  const themeOpen = useUiStore((s) => s.themePanelOpen);
  const setOutlinePanelOpen = useUiStore((s) => s.setOutlinePanelOpen);
  const setVersionPanelOpen = useUiStore((s) => s.setVersionPanelOpen);
  const setAiPanelOpen = useUiStore((s) => s.setAiPanelOpen);
  const setThemePanelOpen = useUiStore((s) => s.setThemePanelOpen);

  useEffect(() => {
    void loadDocument(params.id).then((doc) => {
      if (!doc) {
        toast.error("Document not found");
        router.replace("/");
      }
    });
  }, [params.id, loadDocument, router]);

  if (presentationMode || readingMode) {
    return (
      <div className="relative h-dvh">
        <EditorWorkspace />
        <Button
          type="button"
          className="absolute top-4 right-4 z-50"
          variant="secondary"
          onClick={() => {
            setPresentationMode(false);
            setReadingMode(false);
          }}
        >
          Exit
        </Button>
      </div>
    );
  }

  return (
    <AppShell showExport hideSidebar={false} title={undefined}>
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex items-center gap-2 border-b border-border/60 bg-background/50 px-3 py-2">
          <Input
            value={document?.title ?? ""}
            onChange={(e) => setTitle(e.target.value)}
            className="h-8 max-w-md border-transparent bg-transparent text-sm font-semibold shadow-none focus-visible:border-border focus-visible:bg-background"
            placeholder="Document title"
          />
          <div className="ml-auto flex items-center gap-0.5 overflow-x-auto">
            {(
              [
                {
                  label: "Outline",
                  icon: ListTree,
                  active: outlineOpen,
                  onClick: () => {
                    setThemePanelOpen(false);
                    setVersionPanelOpen(false);
                    setAiPanelOpen(false);
                    setOutlinePanelOpen(!outlineOpen);
                  },
                },
                {
                  label: "Theme",
                  icon: Palette,
                  active: themeOpen,
                  onClick: () => {
                    setOutlinePanelOpen(false);
                    setVersionPanelOpen(false);
                    setAiPanelOpen(false);
                    setThemePanelOpen(!themeOpen);
                  },
                },
                {
                  label: "Versions",
                  icon: History,
                  active: versionOpen,
                  onClick: () => {
                    setOutlinePanelOpen(false);
                    setThemePanelOpen(false);
                    setAiPanelOpen(false);
                    setVersionPanelOpen(!versionOpen);
                  },
                },
                {
                  label: "AI",
                  icon: Sparkles,
                  active: aiOpen,
                  onClick: () => {
                    setOutlinePanelOpen(false);
                    setThemePanelOpen(false);
                    setVersionPanelOpen(false);
                    setAiPanelOpen(!aiOpen);
                  },
                },
                {
                  label: "Reading mode",
                  icon: BookOpen,
                  active: false,
                  onClick: () => setReadingMode(true),
                },
                {
                  label: "Presentation",
                  icon: Presentation,
                  active: false,
                  onClick: () => setPresentationMode(true),
                },
              ] as const
            ).map((item) => (
              <Tooltip key={item.label}>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    className={cn(item.active && "bg-muted text-foreground")}
                    onClick={item.onClick}
                    aria-label={item.label}
                  >
                    <item.icon className="size-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{item.label}</TooltipContent>
              </Tooltip>
            ))}
          </div>
        </div>
        <div className="flex min-h-0 flex-1">
          <div className="min-w-0 flex-1">
            <EditorWorkspace />
          </div>
          {(outlineOpen || themeOpen || versionOpen || aiOpen) && (
            <button
              type="button"
              aria-label="Close panel"
              className="fixed inset-0 z-30 bg-black/40 md:hidden"
              onClick={() => {
                setOutlinePanelOpen(false);
                setThemePanelOpen(false);
                setVersionPanelOpen(false);
                setAiPanelOpen(false);
              }}
            />
          )}
          {outlineOpen && <OutlinePanel />}
          {themeOpen && <ThemePanel />}
          {versionOpen && <VersionPanel />}
          {aiOpen && <AiAssistantPanel />}
        </div>
      </div>
    </AppShell>
  );
}
