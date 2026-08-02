"use client";

import { create } from "zustand";
import { nanoid } from "nanoid";
import type { ExportFormat, ExportJob, ExportJobStatus } from "@/types";

interface ExportState {
  jobs: ExportJob[];
  addJob: (documentId: string, documentTitle: string, format: ExportFormat) => string;
  updateJob: (id: string, patch: Partial<Pick<ExportJob, "status" | "progress" | "error">>) => void;
  removeJob: (id: string) => void;
  clearFinished: () => void;
}

export const useExportStore = create<ExportState>()((set) => ({
  jobs: [],

  addJob: (documentId, documentTitle, format) => {
    const id = nanoid(8);
    const job: ExportJob = {
      id,
      documentId,
      documentTitle,
      format,
      status: "queued" satisfies ExportJobStatus,
      progress: 0,
      createdAt: Date.now(),
    };
    set((state) => ({ jobs: [job, ...state.jobs].slice(0, 20) }));
    return id;
  },

  updateJob: (id, patch) =>
    set((state) => ({
      jobs: state.jobs.map((job) => (job.id === id ? { ...job, ...patch } : job)),
    })),

  removeJob: (id) => set((state) => ({ jobs: state.jobs.filter((job) => job.id !== id) })),

  clearFinished: () =>
    set((state) => ({
      jobs: state.jobs.filter((job) => job.status !== "done" && job.status !== "error"),
    })),
}));
