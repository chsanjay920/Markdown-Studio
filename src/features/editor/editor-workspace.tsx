"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { EditorView } from "@codemirror/view";
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from "react-resizable-panels";
import { toast } from "sonner";
import { MarkdownEditor, insertAtCursor } from "./markdown-editor";
import { EditorToolbar } from "./editor-toolbar";
import { LivePreview } from "@/features/preview/live-preview";
import { useEditorStore } from "@/stores/editor-store";
import { useSettingsStore } from "@/stores/settings-store";
import { useAutosave } from "@/hooks/use-autosave";
import { useImageUpload } from "@/hooks/use-image-upload";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { DocumentTabs } from "./document-tabs";
import { EditorStatusBar } from "./status-bar";

export function EditorWorkspace() {
  const document = useEditorStore((s) => s.document);
  const setContent = useEditorStore((s) => s.setContent);
  const viewMode = useEditorStore((s) => s.viewMode);
  const setViewMode = useEditorStore((s) => s.setViewMode);
  const zenMode = useEditorStore((s) => s.zenMode);
  const setZenMode = useEditorStore((s) => s.setZenMode);
  const focusMode = useEditorStore((s) => s.focusMode);
  const setFocusMode = useEditorStore((s) => s.setFocusMode);
  const scrollToLine = useEditorStore((s) => s.scrollToLine);
  const clearScrollRequest = useEditorStore((s) => s.clearScrollRequest);
  const presentationMode = useEditorStore((s) => s.presentationMode);
  const readingMode = useEditorStore((s) => s.readingMode);

  const editorFontSize = useSettingsStore((s) => s.editorFontSize);
  const wordWrap = useSettingsStore((s) => s.wordWrap);
  const lineNumbers = useSettingsStore((s) => s.lineNumbers);
  const setWordWrap = useSettingsStore((s) => s.setWordWrap);

  const { resolvedTheme } = useTheme();
  const { uploadFile, insertMarkdown } = useImageUpload();
  const [view, setView] = useState<EditorView | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useAutosave();

  // On narrow screens, avoid cramped split view.
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => {
      if (mq.matches && useEditorStore.getState().viewMode === "split") {
        setViewMode("editor");
      }
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [setViewMode]);

  const handleFiles = useCallback(
    async (files: File[]) => {
      if (!view || !document) return;
      for (const file of files) {
        if (!file.type.startsWith("image/")) continue;
        try {
          const image = await uploadFile(file);
          insertAtCursor(view, `\n${insertMarkdown(image, file.name.replace(/\.[^.]+$/, ""))}\n`);
          toast.success("Image added");
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Image upload failed");
        }
      }
    },
    [view, document, uploadFile, insertMarkdown],
  );

  useEffect(() => {
    const onFiles = (e: Event) => {
      const detail = (e as CustomEvent<{ files: File[] }>).detail;
      if (detail?.files) void handleFiles(detail.files);
    };
    window.addEventListener("editor-files", onFiles);
    return () => window.removeEventListener("editor-files", onFiles);
  }, [handleFiles]);

  if (!document) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Loading document…
      </div>
    );
  }

  if (presentationMode || readingMode) {
    return (
      <div className="h-full w-full">
        <LivePreview document={document} className="h-full" />
      </div>
    );
  }

  const showEditor = viewMode === "split" || viewMode === "editor";
  const showPreview = viewMode === "split" || viewMode === "preview";

  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col bg-background",
        zenMode && "fixed inset-0 z-50",
      )}
    >
      {!zenMode && <DocumentTabs />}
      {!zenMode && (
        <EditorToolbar
          view={view}
          viewMode={viewMode}
          wordWrap={wordWrap}
          zenMode={zenMode}
          focusMode={focusMode}
          onViewMode={setViewMode}
          onToggleWordWrap={() => setWordWrap(!wordWrap)}
          onToggleZen={() => setZenMode(!zenMode)}
          onToggleFocus={() => setFocusMode(!focusMode)}
          onInsertImage={() => fileInputRef.current?.click()}
        />
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        multiple
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          void handleFiles(files);
          e.target.value = "";
        }}
      />
      <div className="min-h-0 flex-1">
        {viewMode === "split" ? (
          <PanelGroup orientation="horizontal" className="h-full">
            <Panel defaultSize="50" minSize="25">
              <MarkdownEditor
                value={document.content}
                onChange={setContent}
                fontSize={editorFontSize}
                wordWrap={wordWrap}
                showLineNumbers={lineNumbers}
                dark={resolvedTheme === "dark"}
                focusMode={focusMode}
                scrollToLine={scrollToLine}
                onScrollToLineDone={clearScrollRequest}
                onReady={setView}
              />
            </Panel>
            <PanelResizeHandle className="w-1.5 bg-border/50 transition-colors hover:bg-primary/40" />
            <Panel defaultSize="50" minSize="25">
              <LivePreview document={document} />
            </Panel>
          </PanelGroup>
        ) : (
          <>
            {showEditor && (
              <MarkdownEditor
                value={document.content}
                onChange={setContent}
                fontSize={editorFontSize}
                wordWrap={wordWrap}
                showLineNumbers={lineNumbers}
                dark={resolvedTheme === "dark"}
                focusMode={focusMode}
                scrollToLine={scrollToLine}
                onScrollToLineDone={clearScrollRequest}
                onReady={setView}
                className="h-full w-full"
              />
            )}
            {showPreview && <LivePreview document={document} className="h-full" />}
          </>
        )}
      </div>
      {!zenMode && <EditorStatusBar />}
    </div>
  );
}
