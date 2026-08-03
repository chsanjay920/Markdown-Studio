"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Camera, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEditorStore } from "@/stores/editor-store";
import { deleteSnapshot, listSnapshots } from "@/lib/storage/db";
import type { SnapshotRecord } from "@/types";
import { formatRelativeTime } from "@/lib/utils/text";

export function VersionPanel() {
  const document = useEditorStore((s) => s.document);
  const takeSnapshot = useEditorStore((s) => s.takeSnapshot);
  const restoreContent = useEditorStore((s) => s.restoreContent);
  const [snapshots, setSnapshots] = useState<SnapshotRecord[]>([]);
  const [label, setLabel] = useState("");

  const refresh = async () => {
    if (!document) return;
    setSnapshots(await listSnapshots(document.id));
  };

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [document?.id]);

  if (!document) return null;

  return (
    <div className="flex h-full w-full flex-col border-l border-border/60 bg-background/95 backdrop-blur-xl max-md:fixed max-md:inset-y-0 max-md:right-0 max-md:z-40 max-md:w-[min(100%,20rem)] max-md:shadow-2xl md:w-72">
      <div className="border-b border-border/60 px-3 py-2.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Version history
      </div>
      <div className="flex gap-2 border-b border-border/60 p-3">
        <Input
          placeholder="Snapshot label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="h-8"
        />
        <Button
          type="button"
          size="sm"
          onClick={() =>
            void takeSnapshot(label || "Manual snapshot", false).then(() => {
              setLabel("");
              toast.success("Snapshot saved");
              void refresh();
            })
          }
        >
          <Camera className="size-3.5" />
        </Button>
      </div>
      <ScrollArea className="flex-1">
        <div className="space-y-2 p-3">
          {snapshots.length === 0 ? (
            <p className="text-xs text-muted-foreground">No snapshots yet. Autosaves appear here.</p>
          ) : (
            snapshots.map((snap) => (
              <div
                key={snap.id}
                className="rounded-xl border border-border/60 bg-muted/20 p-3"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium">{snap.label}</span>
                  {snap.automatic && (
                    <span className="text-[10px] text-muted-foreground">auto</span>
                  )}
                </div>
                <div className="mb-2 text-[11px] text-muted-foreground">
                  {formatRelativeTime(snap.createdAt)}
                </div>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      restoreContent(snap.content);
                      toast.success("Restored snapshot");
                    }}
                  >
                    <RotateCcw className="size-3" /> Restore
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() =>
                      void deleteSnapshot(snap.id).then(() => {
                        toast.success("Deleted");
                        void refresh();
                      })
                    }
                  >
                    <Trash2 className="size-3" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
