"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { renderDocument } from "@/lib/render/document-renderer";
import { buildImageMap } from "@/lib/storage/db";
import { useDebounce } from "@/hooks/use-debounce";
import { useSettingsStore } from "@/stores/settings-store";
import { useEditorStore } from "@/stores/editor-store";
import type { DocumentRecord } from "@/types";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface LivePreviewProps {
  document: DocumentRecord;
  className?: string;
  onScrollContainer?: (el: HTMLElement | null) => void;
}

export function LivePreview({ document, className, onScrollContainer }: LivePreviewProps) {
  const brandKit = useSettingsStore((s) => s.brandKit);
  const setOutline = useEditorStore((s) => s.setOutline);
  const debouncedContent = useDebounce(document.content, 280);
  const [html, setHtml] = useState("");
  const [rendering, setRendering] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const scrollPosRef = useRef(0);

  const renderKey = useMemo(
    () =>
      JSON.stringify({
        themeId: document.themeId,
        typography: document.typography,
        customCss: document.customCss,
        exportSettings: {
          paperSize: document.exportSettings.paperSize,
          orientation: document.exportSettings.orientation,
          marginPreset: document.exportSettings.marginPreset,
          margins: document.exportSettings.margins,
          includeCoverPage: document.exportSettings.includeCoverPage,
          includeToc: document.exportSettings.includeToc,
          pageBreakBeforeH1: document.exportSettings.pageBreakBeforeH1,
          watermarkEnabled: document.exportSettings.watermarkEnabled,
          watermarkText: document.exportSettings.watermarkText,
        },
        title: document.title,
        brand: brandKit,
      }),
    [document, brandKit],
  );

  useEffect(() => {
    let cancelled = false;
    setRendering(true);
    void (async () => {
      try {
        const imageMap = await buildImageMap(debouncedContent);
        const result = await renderDocument(
          debouncedContent,
          {
            themeId: document.themeId,
            typography: document.typography,
            mode: "preview",
            title: document.title,
            customCss: document.customCss,
            exportSettings: document.exportSettings,
            imageMap,
            baseUrl: "",
          },
          brandKit,
        );
        if (cancelled) return;
        setHtml(result.html);
        setOutline(result.outline);
      } catch (error) {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : "Preview failed";
        setHtml(
          `<html><body style="font-family:system-ui;padding:2rem;color:#b91c1c"><strong>Preview error</strong><p>${message}</p></body></html>`,
        );
      } finally {
        if (!cancelled) setRendering(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // renderKey covers theme/settings; content is separate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedContent, renderKey, brandKit, setOutline]);

  // Preserve scroll position across iframe reloads to avoid flicker jumps.
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const onLoad = () => {
      try {
        const doc = iframe.contentDocument;
        const win = iframe.contentWindow;
        if (!doc || !win) return;
        win.scrollTo(0, scrollPosRef.current);
        onScrollContainer?.(doc.documentElement);
        win.addEventListener(
          "scroll",
          () => {
            scrollPosRef.current = win.scrollY;
          },
          { passive: true },
        );
      } catch {
        // cross-origin shouldn't happen with srcDoc
      }
    };
    iframe.addEventListener("load", onLoad);
    return () => iframe.removeEventListener("load", onLoad);
  }, [html, onScrollContainer]);

  return (
    <div className={cn("relative h-full w-full overflow-hidden bg-muted/30", className)}>
      {rendering && (
        <div className="pointer-events-none absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full border border-border/60 bg-background/80 px-2.5 py-1 text-[11px] text-muted-foreground shadow-sm backdrop-blur">
          <Loader2 className="size-3 animate-spin" />
          Updating
        </div>
      )}
      <iframe
        ref={iframeRef}
        title="Document preview"
        className="h-full w-full border-0 bg-transparent"
        sandbox="allow-scripts allow-same-origin"
        srcDoc={html || undefined}
      />
    </div>
  );
}
