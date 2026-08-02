import type { DocumentStats } from "@/types";

export function countWords(text: string): number {
  const stripped = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*`\[\]()_~|-]/g, " ")
    .trim();
  if (!stripped) return 0;
  return stripped.split(/\s+/).length;
}

/** Computes rich statistics for a markdown document. */
export function computeDocumentStats(markdown: string, wordsPerPage = 450): DocumentStats {
  const words = countWords(markdown);
  const lines = markdown.length === 0 ? 0 : markdown.split("\n").length;
  const codeBlocks = (markdown.match(/^```/gm) ?? []).length / 2;
  const paragraphs = markdown
    .split(/\n\s*\n/)
    .filter((block) => block.trim().length > 0 && !block.trim().startsWith("```")).length;

  return {
    words,
    characters: markdown.length,
    charactersNoSpaces: markdown.replace(/\s/g, "").length,
    lines,
    paragraphs,
    readingTimeMinutes: Math.max(1, Math.round(words / 225)),
    estimatedPages: Math.max(1, Math.ceil(words / wordsPerPage)),
    headings: (markdown.match(/^#{1,6}\s/gm) ?? []).length,
    codeBlocks: Math.floor(codeBlocks),
    images: (markdown.match(/!\[[^\]]*\]\(/g) ?? []).length,
    links: (markdown.match(/(?<!!)\[[^\]]*\]\(/g) ?? []).length,
    tables: (markdown.match(/^\|.*\|\s*$/gm) ?? []).length > 0 ? (markdown.match(/^\|[\s:|-]+\|\s*$/gm) ?? []).length : 0,
  };
}

export function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: new Date(timestamp).getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function slugifyFileName(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "document";
}
