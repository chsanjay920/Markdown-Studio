"use client";

import { useRef } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDocumentsStore } from "@/stores/documents-store";
import { useSettingsStore } from "@/stores/settings-store";
import { isImportableMarkdown, readTextFile, titleFromFileName } from "@/lib/import/files";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function ImportButton() {
  const inputRef = useRef<HTMLInputElement>(null);
  const createDocument = useDocumentsStore((s) => s.createDocument);
  const defaultThemeId = useSettingsStore((s) => s.defaultThemeId);
  const router = useRouter();

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".md,.mdx,.txt,.markdown,text/plain,text/markdown"
        className="hidden"
        multiple
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          void (async () => {
            for (const file of files) {
              if (!isImportableMarkdown(file)) {
                toast.error(`Skipped ${file.name}`);
                continue;
              }
              try {
                const content = await readTextFile(file);
                const doc = await createDocument({
                  title: titleFromFileName(file.name),
                  content,
                  themeId: defaultThemeId,
                });
                toast.success(`Imported ${file.name}`);
                router.push(`/editor/${doc.id}`);
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Import failed");
              }
            }
          })();
          e.target.value = "";
        }}
      />
      <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
        <Upload className="size-3.5" />
        Import
      </Button>
    </>
  );
}
