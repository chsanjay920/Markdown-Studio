"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, X, XCircle } from "lucide-react";
import { useExportStore } from "@/stores/export-store";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export function ExportQueue() {
  const jobs = useExportStore((s) => s.jobs);
  const removeJob = useExportStore((s) => s.removeJob);
  const clearFinished = useExportStore((s) => s.clearFinished);

  const active = jobs.filter((j) => j.status !== "done" || Date.now() - j.createdAt < 8000);
  if (active.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 left-4 z-50 space-y-2 sm:left-auto sm:w-80">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-medium text-muted-foreground">Exports</span>
        <Button type="button" variant="ghost" size="xs" onClick={clearFinished}>
          Clear
        </Button>
      </div>
      <AnimatePresence>
        {active.slice(0, 4).map((job) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="rounded-xl border border-border/70 bg-background/90 p-3 shadow-lg backdrop-blur-xl"
          >
            <div className="mb-2 flex items-start gap-2">
              {job.status === "done" ? (
                <CheckCircle2 className="mt-0.5 size-4 text-emerald-500" />
              ) : job.status === "error" ? (
                <XCircle className="mt-0.5 size-4 text-destructive" />
              ) : (
                <Loader2 className="mt-0.5 size-4 animate-spin text-muted-foreground" />
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{job.documentTitle}</div>
                <div className="text-[11px] text-muted-foreground">
                  {job.status === "error" ? job.error : `${job.format.toUpperCase()} · ${job.status}`}
                </div>
              </div>
              <button type="button" onClick={() => removeJob(job.id)} aria-label="Dismiss">
                <X className="size-3.5 text-muted-foreground" />
              </button>
            </div>
            {job.status !== "done" && job.status !== "error" && (
              <Progress value={job.progress} className="h-1.5" />
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
