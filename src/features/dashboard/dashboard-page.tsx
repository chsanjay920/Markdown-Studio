"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  BarChart3,
  Clock,
  FileText,
  Pin,
  Plus,
  Sparkles,
  Trash2,
  Copy,
  ArrowUpRight,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useDocumentsStore } from "@/stores/documents-store";
import { STARTER_TEMPLATES } from "@/templates/starters";
import { THEME_LIST } from "@/themes";
import { formatRelativeTime } from "@/lib/utils/text";
import { toast } from "sonner";
import { listExportRecords } from "@/lib/storage/db";
import { useState } from "react";
import type { ExportRecord } from "@/types";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

export function DashboardPage() {
  const router = useRouter();
  const summaries = useDocumentsStore((s) => s.summaries);
  const loaded = useDocumentsStore((s) => s.loaded);
  const refresh = useDocumentsStore((s) => s.refresh);
  const createDocument = useDocumentsStore((s) => s.createDocument);
  const deleteDocument = useDocumentsStore((s) => s.deleteDocument);
  const togglePinned = useDocumentsStore((s) => s.togglePinned);
  const duplicateDocument = useDocumentsStore((s) => s.duplicateDocument);
  const [exports, setExports] = useState<ExportRecord[]>([]);

  useEffect(() => {
    void refresh();
    void listExportRecords().then(setExports);
  }, [refresh]);

  const stats = useMemo(() => {
    const words = summaries.reduce((n, d) => n + d.wordCount, 0);
    const pinned = summaries.filter((d) => d.pinned).length;
    return {
      documents: summaries.length,
      words,
      pinned,
      themes: THEME_LIST.length,
      exports: exports.length,
    };
  }, [summaries, exports]);

  const recent = summaries.slice(0, 8);
  const pinned = summaries.filter((d) => d.pinned).slice(0, 4);

  const createBlank = async () => {
    const doc = await createDocument({
      title: "Untitled document",
      content: STARTER_TEMPLATES[0].content,
      themeId: "modern",
    });
    router.push(`/editor/${doc.id}`);
  };

  return (
    <AppShell>
      <div className="relative min-h-full overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(79,70,229,0.12),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(14,165,233,0.08),_transparent_45%)]" />
        <div className="relative mx-auto max-w-6xl space-y-8 px-4 py-6 sm:space-y-10 sm:px-6 sm:py-8">
          {/* Hero */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="rounded-2xl border border-border/60 bg-background/60 p-5 shadow-[0_20px_60px_rgba(15,18,34,0.08)] backdrop-blur-xl sm:rounded-3xl sm:p-8 md:p-10"
          >
            <Badge variant="secondary" className="mb-3 sm:mb-4">
              <Sparkles className="size-3" />
              Professional Markdown → PDF
            </Badge>
            <h1 className="max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl md:text-5xl">
              Markdown Studio
            </h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
              Write in Markdown. Preview live. Export pixel-perfect PDFs that match exactly what you see.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 sm:mt-6">
              <Button size="lg" onClick={() => void createBlank()}>
                <Plus className="size-4" />
                New document
              </Button>
              <Button size="lg" variant="outline" onClick={() => router.push("/templates")}>
                Browse templates
              </Button>
            </div>
          </motion.section>

          {/* Stats */}
          <section aria-label="Workspace statistics" className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
            {[
              { label: "Documents", value: stats.documents, icon: FileText },
              { label: "Words written", value: stats.words.toLocaleString(), icon: BarChart3 },
              { label: "Pinned", value: stats.pinned, icon: Pin },
              { label: "Exports", value: stats.exports, icon: Clock },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                className="rounded-2xl border border-border/60 bg-background/50 p-4 backdrop-blur"
              >
                <div className="mb-3 flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-medium">{item.label}</span>
                  <item.icon className="size-4" />
                </div>
                <div className="text-2xl font-semibold tracking-tight">{item.value}</div>
              </motion.div>
            ))}
          </section>

          {/* Quick actions + pinned */}
          <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold tracking-tight">Recent documents</h2>
                <Button variant="ghost" size="sm" onClick={() => void createBlank()}>
                  <Plus className="size-3.5" /> New
                </Button>
              </div>
              {!loaded ? (
                <div className="space-y-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-xl" />
                  ))}
                </div>
              ) : recent.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border/70 p-8 text-center text-sm text-muted-foreground">
                  No documents yet. Create your first one.
                </div>
              ) : (
                <div className="space-y-2">
                  {recent.map((doc, i) => (
                    <ContextMenu key={doc.id}>
                      <ContextMenuTrigger asChild>
                        <motion.button
                          type="button"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.03 * i }}
                          onClick={() => router.push(`/editor/${doc.id}`)}
                          className="group flex w-full items-center gap-3 rounded-2xl border border-border/60 bg-background/50 p-3.5 text-left backdrop-blur transition hover:border-border hover:bg-background hover:shadow-md"
                        >
                          <div className="flex size-10 items-center justify-center rounded-xl bg-muted">
                            <FileText className="size-4 text-muted-foreground" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-sm font-medium">{doc.title}</span>
                              {doc.pinned && <Pin className="size-3 text-amber-500" />}
                            </div>
                            <div className="truncate text-xs text-muted-foreground">
                              {doc.excerpt || "Empty document"} · {doc.wordCount} words ·{" "}
                              {formatRelativeTime(doc.updatedAt)}
                            </div>
                          </div>
                          <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
                        </motion.button>
                      </ContextMenuTrigger>
                      <ContextMenuContent>
                        <ContextMenuItem onClick={() => router.push(`/editor/${doc.id}`)}>
                          Open
                        </ContextMenuItem>
                        <ContextMenuItem
                          onClick={() =>
                            void togglePinned(doc.id).then(() => toast.success(doc.pinned ? "Unpinned" : "Pinned"))
                          }
                        >
                          {doc.pinned ? "Unpin" : "Pin"}
                        </ContextMenuItem>
                        <ContextMenuItem
                          onClick={() =>
                            void duplicateDocument(doc.id).then((copy) => {
                              if (copy) {
                                toast.success("Duplicated");
                                router.push(`/editor/${copy.id}`);
                              }
                            })
                          }
                        >
                          <Copy className="size-3.5" /> Duplicate
                        </ContextMenuItem>
                        <ContextMenuItem
                          variant="destructive"
                          onClick={() =>
                            void deleteDocument(doc.id).then(() => toast.success("Deleted"))
                          }
                        >
                          <Trash2 className="size-3.5" /> Delete
                        </ContextMenuItem>
                      </ContextMenuContent>
                    </ContextMenu>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <h2 className="mb-3 text-sm font-semibold tracking-tight">Pinned</h2>
                {pinned.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border/70 p-6 text-sm text-muted-foreground">
                    Pin documents for quick access.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {pinned.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => router.push(`/editor/${doc.id}`)}
                        className="flex w-full items-center gap-2 rounded-xl border border-border/60 bg-background/50 px-3 py-2.5 text-left text-sm hover:bg-background"
                      >
                        <Pin className="size-3.5 text-amber-500" />
                        <span className="truncate">{doc.title}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="mb-3 text-sm font-semibold tracking-tight">Recent exports</h2>
                {exports.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border/70 p-6 text-sm text-muted-foreground">
                    Exported files will appear here.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {exports.slice(0, 5).map((exp) => (
                      <div
                        key={exp.id}
                        className="rounded-xl border border-border/60 bg-background/50 px-3 py-2.5 text-sm"
                      >
                        <div className="truncate font-medium">{exp.documentTitle}</div>
                        <div className="text-xs text-muted-foreground">
                          {exp.format.toUpperCase()} · {formatRelativeTime(exp.createdAt)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Templates */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-tight">Start from a template</h2>
              <Button variant="ghost" size="sm" onClick={() => router.push("/templates")}>
                View all
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {STARTER_TEMPLATES.slice(0, 6).map((t, i) => (
                <motion.button
                  key={t.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i }}
                  onClick={() =>
                    void createDocument({
                      title: t.name,
                      content: t.content,
                      themeId: t.themeId,
                    }).then((doc) => router.push(`/editor/${doc.id}`))
                  }
                  className="rounded-2xl border border-border/60 bg-background/50 p-4 text-left backdrop-blur transition hover:-translate-y-0.5 hover:border-border hover:shadow-lg"
                >
                  <div className="mb-2 text-sm font-semibold">{t.name}</div>
                  <p className="text-xs text-muted-foreground">{t.description}</p>
                </motion.button>
              ))}
            </div>
          </section>
        </div>

        {/* FAB */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => void createBlank()}
          className="fixed bottom-20 right-4 z-40 flex size-12 items-center justify-center rounded-full bg-foreground text-background shadow-xl sm:bottom-6 sm:right-6 sm:size-14"
          aria-label="New document"
        >
          <Plus className="size-5 sm:size-6" />
        </motion.button>
      </div>
    </AppShell>
  );
}
