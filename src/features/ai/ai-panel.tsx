"use client";

import { Sparkles, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";

/**
 * AI Writing Assistant placeholder — UI is fully wired; backend is stubbed
 * for a future provider connection.
 */
export function AiAssistantPanel() {
  const [prompt, setPrompt] = useState("");

  return (
    <div className="flex h-full w-full flex-col border-l border-border/60 bg-background/95 backdrop-blur-xl max-md:fixed max-md:inset-y-0 max-md:right-0 max-md:z-40 max-md:w-[min(100%,20rem)] max-md:shadow-2xl md:w-80">
      <div className="flex items-center gap-2 border-b border-border/60 px-3 py-2.5">
        <Sparkles className="size-3.5 text-violet-500" />
        <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          AI Assistant
        </span>
      </div>
      <div className="flex-1 space-y-3 overflow-auto p-4 text-sm">
        <div className="rounded-2xl border border-border/60 bg-muted/30 p-4">
          <p className="mb-2 font-medium">Coming soon</p>
          <p className="text-xs text-muted-foreground">
            Connect your preferred LLM provider to rewrite sections, generate outlines,
            improve clarity, and draft from notes — without leaving the editor.
          </p>
        </div>
        <div className="space-y-1.5 text-xs text-muted-foreground">
          <p>Try asking:</p>
          <ul className="list-disc space-y-1 pl-4">
            <li>Improve the introduction</li>
            <li>Generate a table of contents</li>
            <li>Make this more concise</li>
            <li>Draft a conclusion</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60 p-3">
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask the assistant…"
          className="mb-2 min-h-20"
        />
        <Button
          type="button"
          className="w-full"
          onClick={() => {
            toast.message("AI assistant placeholder", {
              description: "Connect an API key in Settings to enable writing help.",
            });
            setPrompt("");
          }}
        >
          <Send className="size-3.5" />
          Send
        </Button>
      </div>
    </div>
  );
}
