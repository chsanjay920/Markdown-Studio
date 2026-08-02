"use client";

import { useEffect, useRef } from "react";
import { EditorState, Compartment } from "@codemirror/state";
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  dropCursor,
  rectangularSelection,
  crosshairCursor,
  placeholder,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { searchKeymap, highlightSelectionMatches, openSearchPanel } from "@codemirror/search";
import {
  syntaxHighlighting,
  defaultHighlightStyle,
  bracketMatching,
  foldGutter,
  foldKeymap,
  indentOnInput,
} from "@codemirror/language";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { oneDark } from "./codemirror-theme";

export interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  fontSize?: number;
  wordWrap?: boolean;
  showLineNumbers?: boolean;
  dark?: boolean;
  readOnly?: boolean;
  focusMode?: boolean;
  scrollToLine?: number | null;
  onScrollToLineDone?: () => void;
  onReady?: (view: EditorView) => void;
  className?: string;
}

export function MarkdownEditor({
  value,
  onChange,
  fontSize = 14,
  wordWrap = true,
  showLineNumbers = true,
  dark = false,
  readOnly = false,
  focusMode = false,
  scrollToLine,
  onScrollToLineDone,
  onReady,
  className,
}: MarkdownEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const wrapCompartment = useRef(new Compartment()).current;
  const guttersCompartment = useRef(new Compartment()).current;
  const themeCompartment = useRef(new Compartment()).current;
  const editableCompartment = useRef(new Compartment()).current;
  const fontCompartment = useRef(new Compartment()).current;

  useEffect(() => {
    if (!hostRef.current) return;

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onChangeRef.current(update.state.doc.toString());
      }
    });

    const state = EditorState.create({
      doc: value,
      extensions: [
        history(),
        drawSelection(),
        dropCursor(),
        indentOnInput(),
        bracketMatching(),
        rectangularSelection(),
        crosshairCursor(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        highlightSelectionMatches(),
        foldGutter(),
        placeholder("Start writing markdown…"),
        markdown({ base: markdownLanguage, codeLanguages: languages }),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        keymap.of([
          ...defaultKeymap,
          ...historyKeymap,
          ...searchKeymap,
          ...foldKeymap,
          indentWithTab,
          {
            key: "Mod-f",
            run: openSearchPanel,
          },
        ]),
        updateListener,
        wrapCompartment.of(wordWrap ? EditorView.lineWrapping : []),
        guttersCompartment.of(showLineNumbers ? lineNumbers() : []),
        themeCompartment.of(dark ? oneDark : []),
        editableCompartment.of(EditorView.editable.of(!readOnly)),
        fontCompartment.of(
          EditorView.theme({
            "&": { fontSize: `${fontSize}px`, height: "100%" },
            ".cm-scroller": {
              fontFamily:
                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
              lineHeight: focusMode ? "1.85" : "1.65",
            },
            ".cm-content": { padding: focusMode ? "48px 12% 80px" : "16px 0 48px" },
            "&.cm-focused": { outline: "none" },
            ".cm-gutters": {
              background: "transparent",
              border: "none",
              color: "var(--muted-foreground)",
            },
            ".cm-activeLine": { backgroundColor: "color-mix(in oklab, var(--accent) 45%, transparent)" },
            ".cm-activeLineGutter": { backgroundColor: "transparent" },
          }),
        ),
        EditorView.domEventHandlers({
          drop: (event, view) => {
            // Let parent handle image drops via custom event.
            const files = event.dataTransfer?.files;
            if (files && files.length > 0) {
              const detail = { files: Array.from(files), view };
              hostRef.current?.dispatchEvent(
                new CustomEvent("editor-files", { detail, bubbles: true }),
              );
            }
            return false;
          },
          paste: (event, view) => {
            const items = event.clipboardData?.items;
            if (!items) return false;
            const files: File[] = [];
            for (const item of items) {
              if (item.type.startsWith("image/")) {
                const file = item.getAsFile();
                if (file) files.push(file);
              }
            }
            if (files.length > 0) {
              event.preventDefault();
              hostRef.current?.dispatchEvent(
                new CustomEvent("editor-files", { detail: { files, view }, bubbles: true }),
              );
              return true;
            }
            return false;
          },
        }),
      ],
    });

    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;
    onReady?.(view);

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Mount once; options synced via compartments below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external value into the editor when it changes from outside.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current === value) return;
    view.dispatch({
      changes: { from: 0, to: current.length, insert: value },
    });
  }, [value]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: wrapCompartment.reconfigure(wordWrap ? EditorView.lineWrapping : []),
    });
  }, [wordWrap, wrapCompartment]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: guttersCompartment.reconfigure(showLineNumbers ? lineNumbers() : []),
    });
  }, [showLineNumbers, guttersCompartment]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: themeCompartment.reconfigure(dark ? oneDark : []),
    });
  }, [dark, themeCompartment]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: editableCompartment.reconfigure(EditorView.editable.of(!readOnly)),
    });
  }, [readOnly, editableCompartment]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: fontCompartment.reconfigure(
        EditorView.theme({
          "&": { fontSize: `${fontSize}px`, height: "100%" },
          ".cm-scroller": {
            fontFamily:
              'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
            lineHeight: focusMode ? "1.85" : "1.65",
          },
          ".cm-content": { padding: focusMode ? "48px 12% 80px" : "16px 0 48px" },
        }),
      ),
    });
  }, [fontSize, focusMode, fontCompartment]);

  useEffect(() => {
    if (scrollToLine == null || !viewRef.current) return;
    const view = viewRef.current;
    const line = Math.max(1, Math.min(scrollToLine, view.state.doc.lines));
    const pos = view.state.doc.line(line).from;
    view.dispatch({
      selection: { anchor: pos },
      effects: EditorView.scrollIntoView(pos, { y: "center" }),
    });
    view.focus();
    onScrollToLineDone?.();
  }, [scrollToLine, onScrollToLineDone]);

  return <div ref={hostRef} className={className ?? "h-full w-full overflow-hidden"} />;
}

/** Insert text at the current cursor (or replace selection). */
export function insertAtCursor(view: EditorView, text: string): void {
  const { from, to } = view.state.selection.main;
  view.dispatch({
    changes: { from, to, insert: text },
    selection: { anchor: from + text.length },
  });
  view.focus();
}

/** Wrap selection with prefix/suffix markdown markers. */
export function wrapSelection(view: EditorView, prefix: string, suffix = prefix): void {
  const { from, to } = view.state.selection.main;
  const selected = view.state.sliceDoc(from, to);
  view.dispatch({
    changes: { from, to, insert: `${prefix}${selected}${suffix}` },
    selection: {
      anchor: from + prefix.length,
      head: from + prefix.length + selected.length,
    },
  });
  view.focus();
}
