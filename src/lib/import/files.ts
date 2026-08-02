/**
 * Import helpers for .md / .mdx / .txt files.
 */

export async function readTextFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}

export function isImportableMarkdown(file: File): boolean {
  const name = file.name.toLowerCase();
  return (
    name.endsWith(".md") ||
    name.endsWith(".mdx") ||
    name.endsWith(".txt") ||
    name.endsWith(".markdown") ||
    file.type.startsWith("text/")
  );
}

export function titleFromFileName(fileName: string): string {
  return fileName.replace(/\.(md|mdx|txt|markdown)$/i, "").replace(/[-_]+/g, " ").trim() || "Imported document";
}
