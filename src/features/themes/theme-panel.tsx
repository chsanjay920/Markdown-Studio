"use client";

import { useEditorStore } from "@/stores/editor-store";
import { THEME_LIST, getTheme } from "@/themes";
import { FONT_LIST } from "@/lib/fonts";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { FontId, ThemeId } from "@/types";

export function ThemePanel() {
  const document = useEditorStore((s) => s.document);
  const setThemeId = useEditorStore((s) => s.setThemeId);
  const setTypography = useEditorStore((s) => s.setTypography);
  const setCustomCss = useEditorStore((s) => s.setCustomCss);

  if (!document) return null;
  const theme = getTheme(document.themeId);

  return (
    <div className="flex h-full w-full flex-col border-l border-border/60 bg-background/95 backdrop-blur-xl max-md:fixed max-md:inset-y-0 max-md:right-0 max-md:z-40 max-md:w-[min(100%,22rem)] max-md:shadow-2xl md:w-80">
      <div className="border-b border-border/60 px-3 py-2.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Theme & typography
      </div>
      <ScrollArea className="flex-1">
        <div className="space-y-5 p-3">
          <div>
            <Label className="mb-2 block text-xs">Document theme</Label>
            <div className="grid grid-cols-2 gap-2">
              {THEME_LIST.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeId(t.id as ThemeId)}
                  className={cn(
                    "rounded-xl border p-2 text-left transition",
                    document.themeId === t.id
                      ? "border-foreground/40 bg-muted shadow-sm"
                      : "border-border/60 hover:bg-muted/40",
                  )}
                >
                  <div
                    className="mb-1.5 h-8 rounded-md border"
                    style={{
                      background: `linear-gradient(135deg, ${t.tokens.accentSoft}, ${t.tokens.pageBackground})`,
                      borderColor: t.tokens.borderColor,
                    }}
                  />
                  <div className="truncate text-[11px] font-medium">{t.name}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Body font</Label>
            <Select
              value={document.typography.bodyFont}
              onValueChange={(v) => setTypography({ bodyFont: v as FontId })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_LIST.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Heading font</Label>
            <Select
              value={document.typography.headingFont}
              onValueChange={(v) => setTypography({ headingFont: v as FontId })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_LIST.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">
              Font size ({document.typography.fontSize}pt)
            </Label>
            <input
              type="range"
              min={9}
              max={16}
              step={0.5}
              value={document.typography.fontSize}
              onChange={(e) => setTypography({ fontSize: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs">
              Line height ({document.typography.lineHeight.toFixed(2)})
            </Label>
            <input
              type="range"
              min={1.3}
              max={2.2}
              step={0.05}
              value={document.typography.lineHeight}
              onChange={(e) => setTypography({ lineHeight: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Custom CSS</Label>
            <Textarea
              value={document.customCss}
              onChange={(e) => setCustomCss(e.target.value)}
              placeholder={`.doc h1 { letter-spacing: -0.02em; }`}
              className="min-h-28 font-mono text-xs"
            />
            <p className="text-[10px] text-muted-foreground">
              Applied on top of {theme.name}. Same CSS is used for preview and PDF.
            </p>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
