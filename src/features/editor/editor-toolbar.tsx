"use client";

import type { EditorView } from "@codemirror/view";
import { openSearchPanel } from "@codemirror/search";
import { undo, redo } from "@codemirror/commands";
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListChecks,
  Quote,
  Link,
  ImageIcon,
  Table,
  Minus,
  Undo2,
  Redo2,
  Search,
  WrapText,
  Maximize2,
  Focus,
  Columns2,
  Eye,
  FileCode2,
  Highlighter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { insertAtCursor, wrapSelection } from "./markdown-editor";
import type { EditorViewMode } from "@/stores/editor-store";
import { cn } from "@/lib/utils";

interface EditorToolbarProps {
  view: EditorView | null;
  viewMode: EditorViewMode;
  wordWrap: boolean;
  zenMode: boolean;
  focusMode: boolean;
  onViewMode: (mode: EditorViewMode) => void;
  onToggleWordWrap: () => void;
  onToggleZen: () => void;
  onToggleFocus: () => void;
  onInsertImage: () => void;
  className?: string;
}

function ToolBtn({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-foreground"
          onClick={onClick}
          aria-label={label}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}

export function EditorToolbar({
  view,
  viewMode,
  wordWrap,
  zenMode,
  focusMode,
  onViewMode,
  onToggleWordWrap,
  onToggleZen,
  onToggleFocus,
  onInsertImage,
  className,
}: EditorToolbarProps) {
  const run = (fn: (v: EditorView) => void) => {
    if (view) fn(view);
  };

  return (
    <div
      className={cn(
        "flex max-h-[40vh] flex-wrap items-center gap-0.5 overflow-y-auto border-b border-border/60 bg-background/60 px-2 py-1.5 backdrop-blur-xl sm:max-h-none",
        className,
      )}
    >
      <ToolBtn label="Undo" onClick={() => run((v) => undo(v))}>
        <Undo2 className="size-3.5" />
      </ToolBtn>
      <ToolBtn label="Redo" onClick={() => run((v) => redo(v))}>
        <Redo2 className="size-3.5" />
      </ToolBtn>
      <Separator orientation="vertical" className="mx-1 h-5" />
      <ToolBtn label="Bold" onClick={() => run((v) => wrapSelection(v, "**"))}>
        <Bold className="size-3.5" />
      </ToolBtn>
      <ToolBtn label="Italic" onClick={() => run((v) => wrapSelection(v, "*"))}>
        <Italic className="size-3.5" />
      </ToolBtn>
      <ToolBtn label="Strikethrough" onClick={() => run((v) => wrapSelection(v, "~~"))}>
        <Strikethrough className="size-3.5" />
      </ToolBtn>
      <ToolBtn label="Highlight" onClick={() => run((v) => wrapSelection(v, "=="))}>
        <Highlighter className="size-3.5" />
      </ToolBtn>
      <ToolBtn label="Inline code" onClick={() => run((v) => wrapSelection(v, "`"))}>
        <Code className="size-3.5" />
      </ToolBtn>
      <Separator orientation="vertical" className="mx-1 h-5" />
      <ToolBtn
        label="Heading 1"
        onClick={() => run((v) => insertAtCursor(v, "\n# "))}
      >
        <Heading1 className="size-3.5" />
      </ToolBtn>
      <ToolBtn
        label="Heading 2"
        onClick={() => run((v) => insertAtCursor(v, "\n## "))}
      >
        <Heading2 className="size-3.5" />
      </ToolBtn>
      <ToolBtn
        label="Heading 3"
        onClick={() => run((v) => insertAtCursor(v, "\n### "))}
      >
        <Heading3 className="size-3.5" />
      </ToolBtn>
      <Separator orientation="vertical" className="mx-1 h-5" />
      <ToolBtn
        label="Bullet list"
        onClick={() => run((v) => insertAtCursor(v, "\n- "))}
      >
        <List className="size-3.5" />
      </ToolBtn>
      <ToolBtn
        label="Numbered list"
        onClick={() => run((v) => insertAtCursor(v, "\n1. "))}
      >
        <ListOrdered className="size-3.5" />
      </ToolBtn>
      <ToolBtn
        label="Task list"
        onClick={() => run((v) => insertAtCursor(v, "\n- [ ] "))}
      >
        <ListChecks className="size-3.5" />
      </ToolBtn>
      <ToolBtn
        label="Quote"
        onClick={() => run((v) => insertAtCursor(v, "\n> "))}
      >
        <Quote className="size-3.5" />
      </ToolBtn>
      <ToolBtn
        label="Link"
        onClick={() =>
          run((v) => {
            const { from, to } = v.state.selection.main;
            const selected = v.state.sliceDoc(from, to) || "text";
            insertAtCursor(v, `[${selected}](https://)`);
          })
        }
      >
        <Link className="size-3.5" />
      </ToolBtn>
      <ToolBtn label="Image" onClick={onInsertImage}>
        <ImageIcon className="size-3.5" />
      </ToolBtn>
      <ToolBtn
        label="Table"
        onClick={() =>
          run((v) =>
            insertAtCursor(
              v,
              "\n| Column | Column |\n| --- | --- |\n| Cell | Cell |\n",
            ),
          )
        }
      >
        <Table className="size-3.5" />
      </ToolBtn>
      <ToolBtn
        label="Divider"
        onClick={() => run((v) => insertAtCursor(v, "\n\n---\n\n"))}
      >
        <Minus className="size-3.5" />
      </ToolBtn>
      <Separator orientation="vertical" className="mx-1 h-5" />
      <ToolBtn label="Search" onClick={() => run((v) => openSearchPanel(v))}>
        <Search className="size-3.5" />
      </ToolBtn>
      <ToolBtn label="Word wrap" onClick={onToggleWordWrap}>
        <WrapText className={cn("size-3.5", wordWrap && "text-foreground")} />
      </ToolBtn>
      <div className="ml-auto flex items-center gap-0.5">
        <ToolBtn label="Editor only" onClick={() => onViewMode("editor")}>
          <FileCode2 className={cn("size-3.5", viewMode === "editor" && "text-foreground")} />
        </ToolBtn>
        <ToolBtn label="Split view" onClick={() => onViewMode("split")}>
          <Columns2 className={cn("size-3.5", viewMode === "split" && "text-foreground")} />
        </ToolBtn>
        <ToolBtn label="Preview only" onClick={() => onViewMode("preview")}>
          <Eye className={cn("size-3.5", viewMode === "preview" && "text-foreground")} />
        </ToolBtn>
        <Separator orientation="vertical" className="mx-1 h-5" />
        <ToolBtn label="Focus mode" onClick={onToggleFocus}>
          <Focus className={cn("size-3.5", focusMode && "text-foreground")} />
        </ToolBtn>
        <ToolBtn label="Zen mode" onClick={onToggleZen}>
          <Maximize2 className={cn("size-3.5", zenMode && "text-foreground")} />
        </ToolBtn>
      </div>
    </div>
  );
}
