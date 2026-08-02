"use client";

import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type {
  DocumentRecord,
  DocumentSummary,
  ExportRecord,
  ImageRecord,
  SnapshotRecord,
} from "@/types";
import { countWords } from "@/lib/utils/text";

interface MarkdownStudioDB extends DBSchema {
  documents: {
    key: string;
    value: DocumentRecord;
    indexes: { "by-updated": number };
  };
  snapshots: {
    key: string;
    value: SnapshotRecord;
    indexes: { "by-document": string };
  };
  images: {
    key: string;
    value: ImageRecord;
  };
  exports: {
    key: string;
    value: ExportRecord;
    indexes: { "by-created": number };
  };
}

const DB_NAME = "markdown-studio";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<MarkdownStudioDB>> | null = null;

function getDb(): Promise<IDBPDatabase<MarkdownStudioDB>> {
  if (!dbPromise) {
    dbPromise = openDB<MarkdownStudioDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const docs = db.createObjectStore("documents", { keyPath: "id" });
        docs.createIndex("by-updated", "updatedAt");
        const snaps = db.createObjectStore("snapshots", { keyPath: "id" });
        snaps.createIndex("by-document", "documentId");
        db.createObjectStore("images", { keyPath: "id" });
        const exports = db.createObjectStore("exports", { keyPath: "id" });
        exports.createIndex("by-created", "createdAt");
      },
    });
  }
  return dbPromise;
}

/* -------------------------------- Documents ------------------------------- */

export async function saveDocument(doc: DocumentRecord): Promise<void> {
  const db = await getDb();
  await db.put("documents", doc);
}

export async function getDocument(id: string): Promise<DocumentRecord | undefined> {
  const db = await getDb();
  return db.get("documents", id);
}

export async function deleteDocument(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("documents", id);
  const snapshots = await db.getAllFromIndex("snapshots", "by-document", id);
  const tx = db.transaction("snapshots", "readwrite");
  await Promise.all(snapshots.map((s) => tx.store.delete(s.id)));
  await tx.done;
}

export async function listDocumentSummaries(): Promise<DocumentSummary[]> {
  const db = await getDb();
  const docs = await db.getAll("documents");
  return docs
    .map((doc) => {
      const { content, ...rest } = doc;
      return {
        ...rest,
        wordCount: countWords(content),
        excerpt: content.replace(/[#>*`\[\]_~-]/g, "").trim().slice(0, 140),
      };
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

/* -------------------------------- Snapshots ------------------------------- */

export async function saveSnapshot(snapshot: SnapshotRecord): Promise<void> {
  const db = await getDb();
  await db.put("snapshots", snapshot);
}

export async function listSnapshots(documentId: string): Promise<SnapshotRecord[]> {
  const db = await getDb();
  const snapshots = await db.getAllFromIndex("snapshots", "by-document", documentId);
  return snapshots.sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteSnapshot(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("snapshots", id);
}

/** Keeps at most `max` automatic snapshots per document. */
export async function pruneAutomaticSnapshots(documentId: string, max = 25): Promise<void> {
  const db = await getDb();
  const snapshots = (await db.getAllFromIndex("snapshots", "by-document", documentId))
    .filter((s) => s.automatic)
    .sort((a, b) => b.createdAt - a.createdAt);
  const excess = snapshots.slice(max);
  if (excess.length === 0) return;
  const tx = db.transaction("snapshots", "readwrite");
  await Promise.all(excess.map((s) => tx.store.delete(s.id)));
  await tx.done;
}

/* ---------------------------------- Images -------------------------------- */

export async function saveImage(image: ImageRecord): Promise<void> {
  const db = await getDb();
  await db.put("images", image);
}

export async function getImage(id: string): Promise<ImageRecord | undefined> {
  const db = await getDb();
  return db.get("images", id);
}

export async function getAllImages(): Promise<ImageRecord[]> {
  const db = await getDb();
  return db.getAll("images");
}

export async function deleteImage(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("images", id);
}

/**
 * Resolves every `img://<id>` reference in the markdown into a map of
 * id -> data URL, so the renderer can inline real image data.
 */
export async function buildImageMap(markdown: string): Promise<Record<string, string>> {
  const ids = [...markdown.matchAll(/img:\/\/([\w-]+)/g)].map((m) => m[1]);
  const unique = [...new Set(ids)];
  const map: Record<string, string> = {};
  await Promise.all(
    unique.map(async (id) => {
      const image = await getImage(id);
      if (image) map[id] = image.dataUrl;
    }),
  );
  return map;
}

/* ---------------------------------- Exports ------------------------------- */

export async function saveExportRecord(record: ExportRecord): Promise<void> {
  const db = await getDb();
  await db.put("exports", record);
  // Keep the history bounded.
  const all = await db.getAllFromIndex("exports", "by-created");
  if (all.length > 50) {
    const tx = db.transaction("exports", "readwrite");
    await Promise.all(all.slice(0, all.length - 50).map((r) => tx.store.delete(r.id)));
    await tx.done;
  }
}

export async function listExportRecords(): Promise<ExportRecord[]> {
  const db = await getDb();
  const all = await db.getAllFromIndex("exports", "by-created");
  return all.reverse();
}
