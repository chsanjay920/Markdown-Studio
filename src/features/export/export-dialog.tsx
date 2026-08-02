"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Download, FileCode, FileText, Printer } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUiStore } from "@/stores/ui-store";
import { useEditorStore } from "@/stores/editor-store";
import { useExportStore } from "@/stores/export-store";
import { buildImageMap, saveExportRecord } from "@/lib/storage/db";
import { slugifyFileName } from "@/lib/utils/text";
import { nanoid } from "nanoid";
import type { ExportSettings } from "@/types";
import { createDefaultExportSettings } from "@/lib/defaults";

const formSchema = z.object({
  paperSize: z.enum(["a4", "letter", "legal"]),
  orientation: z.enum(["portrait", "landscape"]),
  marginPreset: z.enum(["normal", "narrow", "wide", "custom"]),
  scale: z.number().min(0.5).max(1.5),
  quality: z.enum(["print", "screen"]),
  headerEnabled: z.boolean(),
  headerText: z.string(),
  footerEnabled: z.boolean(),
  footerText: z.string(),
  pageNumbers: z.boolean(),
  watermarkEnabled: z.boolean(),
  watermarkText: z.string(),
  includeCoverPage: z.boolean(),
  includeToc: z.boolean(),
  includeBookmarks: z.boolean(),
  pageBreakBeforeH1: z.boolean(),
  passwordEnabled: z.boolean(),
  password: z.string(),
  metaTitle: z.string(),
  metaAuthor: z.string(),
  metaSubject: z.string(),
  metaKeywords: z.string(),
});

type FormValues = z.infer<typeof formSchema>;

function toFormValues(settings: ExportSettings, title = ""): FormValues {
  const defaults = createDefaultExportSettings();
  const merged = { ...defaults, ...settings, metadata: { ...defaults.metadata, ...settings.metadata } };
  return {
    paperSize: merged.paperSize,
    orientation: merged.orientation,
    marginPreset: merged.marginPreset,
    scale: typeof merged.scale === "number" ? merged.scale : 1,
    quality: merged.quality,
    headerEnabled: Boolean(merged.headerEnabled),
    headerText: merged.headerText ?? "",
    footerEnabled: Boolean(merged.footerEnabled),
    footerText: merged.footerText ?? "",
    pageNumbers: Boolean(merged.pageNumbers),
    watermarkEnabled: Boolean(merged.watermarkEnabled),
    watermarkText: merged.watermarkText ?? "",
    includeCoverPage: Boolean(merged.includeCoverPage),
    includeToc: Boolean(merged.includeToc),
    includeBookmarks: Boolean(merged.includeBookmarks),
    pageBreakBeforeH1: Boolean(merged.pageBreakBeforeH1),
    passwordEnabled: Boolean(merged.passwordEnabled),
    password: merged.password ?? "",
    metaTitle: merged.metadata.title || title,
    metaAuthor: merged.metadata.author ?? "",
    metaSubject: merged.metadata.subject ?? "",
    metaKeywords: merged.metadata.keywords ?? "",
  };
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExportDialog() {
  const open = useUiStore((s) => s.exportDialogOpen);
  const setOpen = useUiStore((s) => s.setExportDialogOpen);
  const document = useEditorStore((s) => s.document);
  const setExportSettings = useEditorStore((s) => s.setExportSettings);
  const save = useEditorStore((s) => s.save);
  const addJob = useExportStore((s) => s.addJob);
  const updateJob = useExportStore((s) => s.updateJob);
  const [busy, setBusy] = useState(false);

  const settings = document?.exportSettings;
  const defaultValues = toFormValues(createDefaultExportSettings());

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
    values: settings ? toFormValues(settings, document?.title ?? "") : defaultValues,
  });

  const scale = form.watch("scale") ?? 1;

  if (!document || !settings) return null;

  const applyForm = (values: FormValues): ExportSettings => ({
    ...createDefaultExportSettings(),
    ...settings,
    paperSize: values.paperSize,
    orientation: values.orientation,
    marginPreset: values.marginPreset,
    scale: values.scale ?? 1,
    quality: values.quality,
    headerEnabled: values.headerEnabled,
    headerText: values.headerText,
    footerEnabled: values.footerEnabled,
    footerText: values.footerText,
    pageNumbers: values.pageNumbers,
    watermarkEnabled: values.watermarkEnabled,
    watermarkText: values.watermarkText,
    includeCoverPage: values.includeCoverPage,
    includeToc: values.includeToc,
    includeBookmarks: values.includeBookmarks,
    pageBreakBeforeH1: values.pageBreakBeforeH1,
    passwordEnabled: values.passwordEnabled,
    password: values.password,
    metadata: {
      title: values.metaTitle || document.title,
      author: values.metaAuthor,
      subject: values.metaSubject,
      keywords: values.metaKeywords,
    },
  });

  const exportPdf = async () => {
    const values = form.getValues();
    const exportSettings = applyForm(values);
    setExportSettings(exportSettings);
    await save();

    const jobId = addJob(document.id, document.title, "pdf");
    setBusy(true);
    updateJob(jobId, { status: "rendering", progress: 20 });

    try {
      const imageMap = await buildImageMap(document.content);
      updateJob(jobId, { status: "generating", progress: 50 });
      const res = await fetch("/api/export/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          markdown: document.content,
          title: document.title,
          themeId: document.themeId,
          typography: document.typography,
          exportSettings,
          customCss: document.customCss,
          imageMap,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || `Export failed (${res.status})`);
      }
      const blob = await res.blob();
      const fileName = `${slugifyFileName(document.title)}.pdf`;
      downloadBlob(blob, fileName);
      await saveExportRecord({
        id: nanoid(10),
        documentId: document.id,
        documentTitle: document.title,
        format: "pdf",
        fileName,
        createdAt: Date.now(),
        fileSize: blob.size,
      });
      updateJob(jobId, { status: "done", progress: 100 });
      toast.success("PDF exported");
      setOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : "PDF export failed";
      updateJob(jobId, { status: "error", error: message, progress: 100 });
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const exportHtml = async () => {
    const values = form.getValues();
    const exportSettings = applyForm(values);
    setBusy(true);
    try {
      const imageMap = await buildImageMap(document.content);
      const res = await fetch("/api/export/html", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          markdown: document.content,
          title: document.title,
          themeId: document.themeId,
          typography: document.typography,
          exportSettings,
          customCss: document.customCss,
          imageMap,
        }),
      });
      if (!res.ok) throw new Error("HTML export failed");
      const html = await res.text();
      downloadBlob(new Blob([html], { type: "text/html" }), `${slugifyFileName(document.title)}.html`);
      toast.success("HTML exported");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "HTML export failed");
    } finally {
      setBusy(false);
    }
  };

  const exportMarkdown = () => {
    downloadBlob(
      new Blob([document.content], { type: "text/markdown" }),
      `${slugifyFileName(document.title)}.md`,
    );
    toast.success("Markdown exported");
  };

  const printDoc = async () => {
    const values = form.getValues();
    const exportSettings = applyForm(values);
    setBusy(true);
    try {
      const imageMap = await buildImageMap(document.content);
      const res = await fetch("/api/export/html", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          markdown: document.content,
          title: document.title,
          themeId: document.themeId,
          typography: document.typography,
          exportSettings,
          customCss: document.customCss,
          imageMap,
        }),
      });
      if (!res.ok) throw new Error("Print preview failed");
      const html = await res.text();
      const w = window.open("", "_blank");
      if (!w) throw new Error("Popup blocked");
      w.document.write(html);
      w.document.close();
      w.focus();
      setTimeout(() => w.print(), 500);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Print failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Export document</DialogTitle>
          <DialogDescription>
            Configure page layout, then export a pixel-perfect PDF that matches the preview.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="page" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="page">Page</TabsTrigger>
            <TabsTrigger value="chrome">Chrome</TabsTrigger>
            <TabsTrigger value="structure">Structure</TabsTrigger>
            <TabsTrigger value="meta">Meta</TabsTrigger>
          </TabsList>

          <TabsContent value="page" className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Paper</Label>
                <Select
                  value={form.watch("paperSize")}
                  onValueChange={(v) => form.setValue("paperSize", v as FormValues["paperSize"])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a4">A4</SelectItem>
                    <SelectItem value="letter">Letter</SelectItem>
                    <SelectItem value="legal">Legal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Orientation</Label>
                <Select
                  value={form.watch("orientation")}
                  onValueChange={(v) =>
                    form.setValue("orientation", v as FormValues["orientation"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="portrait">Portrait</SelectItem>
                    <SelectItem value="landscape">Landscape</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Margins</Label>
                <Select
                  value={form.watch("marginPreset")}
                  onValueChange={(v) =>
                    form.setValue("marginPreset", v as FormValues["marginPreset"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="narrow">Narrow</SelectItem>
                    <SelectItem value="wide">Wide</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Quality</Label>
                <Select
                  value={form.watch("quality")}
                  onValueChange={(v) => form.setValue("quality", v as FormValues["quality"])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="print">Print (2x DPI)</SelectItem>
                    <SelectItem value="screen">Screen</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Scale ({scale.toFixed(2)})</Label>
              <input
                type="range"
                min={0.5}
                max={1.5}
                step={0.05}
                className="w-full"
                value={scale}
                onChange={(e) => form.setValue("scale", Number(e.target.value))}
              />
            </div>
          </TabsContent>

          <TabsContent value="chrome" className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <Label>Header</Label>
              <Switch
                checked={form.watch("headerEnabled")}
                onCheckedChange={(v) => form.setValue("headerEnabled", v)}
              />
            </div>
            <Input
              placeholder="{title}"
              disabled={!form.watch("headerEnabled")}
              {...form.register("headerText")}
            />
            <div className="flex items-center justify-between">
              <Label>Footer</Label>
              <Switch
                checked={form.watch("footerEnabled")}
                onCheckedChange={(v) => form.setValue("footerEnabled", v)}
              />
            </div>
            <Input
              placeholder="Optional footer text"
              disabled={!form.watch("footerEnabled")}
              {...form.register("footerText")}
            />
            <div className="flex items-center justify-between">
              <Label>Page numbers</Label>
              <Switch
                checked={form.watch("pageNumbers")}
                onCheckedChange={(v) => form.setValue("pageNumbers", v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Watermark</Label>
              <Switch
                checked={form.watch("watermarkEnabled")}
                onCheckedChange={(v) => form.setValue("watermarkEnabled", v)}
              />
            </div>
            <Input
              placeholder="CONFIDENTIAL"
              disabled={!form.watch("watermarkEnabled")}
              {...form.register("watermarkText")}
            />
          </TabsContent>

          <TabsContent value="structure" className="mt-4 space-y-4">
            {(
              [
                ["includeCoverPage", "Cover page"],
                ["includeToc", "Table of contents"],
                ["includeBookmarks", "PDF bookmarks"],
                ["pageBreakBeforeH1", "Page break before H1"],
                ["passwordEnabled", "Password protect PDF"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="flex items-center justify-between">
                <Label>{label}</Label>
                <Switch
                  checked={form.watch(key)}
                  onCheckedChange={(v) => form.setValue(key, v)}
                />
              </div>
            ))}
            {form.watch("passwordEnabled") && (
              <Input type="password" placeholder="Password" {...form.register("password")} />
            )}
          </TabsContent>

          <TabsContent value="meta" className="mt-4 space-y-3">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input {...form.register("metaTitle")} placeholder={document.title} />
            </div>
            <div className="space-y-2">
              <Label>Author</Label>
              <Input {...form.register("metaAuthor")} />
            </div>
            <div className="space-y-2">
              <Label>Subject</Label>
              <Input {...form.register("metaSubject")} />
            </div>
            <div className="space-y-2">
              <Label>Keywords</Label>
              <Input {...form.register("metaKeywords")} placeholder="comma, separated" />
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={exportMarkdown} disabled={busy}>
              <FileText className="size-3.5" />
              Markdown
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => void exportHtml()} disabled={busy}>
              <FileCode className="size-3.5" />
              HTML
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => void printDoc()} disabled={busy}>
              <Printer className="size-3.5" />
              Print
            </Button>
          </div>
          <Button type="button" onClick={() => void exportPdf()} disabled={busy}>
            <Download className="size-3.5" />
            {busy ? "Exporting…" : "Export PDF"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
