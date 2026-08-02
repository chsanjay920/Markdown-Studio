import type { Root, Element, ElementContent } from "hast";
import { visit } from "unist-util-visit";
import { toString as hastToString } from "hast-util-to-string";

export interface RehypeCodeOptions {
  /** Shiki theme name, e.g. "github-light". */
  shikiTheme: string;
}

/** Parses `{1,3-5}` style line-highlight metadata. */
function parseHighlightLines(meta: string): Set<number> {
  const lines = new Set<number>();
  const match = meta.match(/\{([\d,\s-]+)\}/);
  if (!match) return lines;
  for (const part of match[1].split(",")) {
    const range = part.trim().split("-").map(Number);
    if (range.length === 2 && !Number.isNaN(range[0]) && !Number.isNaN(range[1])) {
      for (let i = range[0]; i <= range[1]; i++) lines.add(i);
    } else if (!Number.isNaN(range[0]) && range[0] > 0) {
      lines.add(range[0]);
    }
  }
  return lines;
}

function plainCodeBlock(code: string, language: string): Element {
  return {
    type: "element",
    tagName: "pre",
    properties: { className: ["shiki-fallback"], "data-lang": language },
    children: [
      {
        type: "element",
        tagName: "code",
        properties: {},
        children: code.split("\n").map(
          (line): ElementContent => ({
            type: "element",
            tagName: "span",
            properties: { className: ["line"] },
            children: [{ type: "text", value: line }],
          }),
        ),
      },
    ],
  };
}

/**
 * Replaces fenced code blocks with fully highlighted, labelled blocks.
 *
 * - Shiki syntax highlighting (theme-aware)
 * - Language label + copy button header
 * - CSS-counter line numbers
 * - `{1,3-5}` line highlighting
 * - ```mermaid blocks become <div class="mermaid"> for client-side rendering
 */
export default function rehypeCode(options: RehypeCodeOptions) {
  return async (tree: Root): Promise<void> => {
    const targets: { node: Element; index: number; parent: Element | Root }[] = [];

    visit(tree, "element", (node: Element, index, parent) => {
      if (
        node.tagName === "pre" &&
        index !== undefined &&
        parent &&
        node.children.length === 1 &&
        node.children[0].type === "element" &&
        (node.children[0] as Element).tagName === "code"
      ) {
        targets.push({ node, index, parent: parent as Element | Root });
      }
    });

    if (targets.length === 0) return;

    const { codeToHast } = await import("shiki");

    for (const { node, index, parent } of targets) {
      const codeEl = node.children[0] as Element;
      const classNames = Array.isArray(codeEl.properties.className)
        ? codeEl.properties.className.map(String)
        : [];
      const langClass = classNames.find((c) => c.startsWith("language-"));
      const language = langClass ? langClass.slice("language-".length) : "text";
      const code = hastToString(codeEl).replace(/\n$/, "");
      const meta =
        (codeEl.data as { meta?: string } | undefined)?.meta ??
        (typeof codeEl.properties.metastring === "string" ? codeEl.properties.metastring : "");

      if (language === "mermaid") {
        const mermaidDiv: Element = {
          type: "element",
          tagName: "div",
          properties: { className: ["mermaid-diagram"] },
          children: [
            {
              type: "element",
              tagName: "pre",
              properties: { className: ["mermaid"] },
              children: [{ type: "text", value: code }],
            },
          ],
          position: node.position,
        };
        parent.children[index] = mermaidDiv;
        continue;
      }

      const highlightLines = parseHighlightLines(meta);
      let highlighted: Element;
      try {
        const hast = await codeToHast(code, {
          lang: language,
          theme: options.shikiTheme,
        });
        highlighted = hast.children[0] as Element;
        highlighted.properties = { ...highlighted.properties, "data-lang": language };
        // Strip inline background so the theme's code background applies.
        if (typeof highlighted.properties.style === "string") {
          highlighted.properties.style = highlighted.properties.style
            .split(";")
            .filter((rule) => !rule.trim().startsWith("background"))
            .join(";");
        }
      } catch {
        highlighted = plainCodeBlock(code, language);
      }

      if (highlightLines.size > 0) {
        let lineNo = 0;
        visit(highlighted, "element", (el: Element) => {
          const cls = Array.isArray(el.properties.className)
            ? el.properties.className.map(String)
            : [];
          if (el.tagName === "span" && cls.includes("line")) {
            lineNo += 1;
            if (highlightLines.has(lineNo)) {
              el.properties.className = [...cls, "highlighted"];
            }
          }
        });
      }

      const wrapper: Element = {
        type: "element",
        tagName: "figure",
        properties: { className: ["code-block"], "data-language": language },
        children: [
          {
            type: "element",
            tagName: "figcaption",
            properties: { className: ["code-block-header"] },
            children: [
              {
                type: "element",
                tagName: "span",
                properties: { className: ["code-lang"] },
                children: [{ type: "text", value: language === "text" ? "plain text" : language }],
              },
              {
                type: "element",
                tagName: "button",
                properties: { className: ["code-copy"], type: "button", "data-code": code },
                children: [{ type: "text", value: "Copy" }],
              },
            ],
          },
          highlighted,
        ],
        position: node.position,
      };

      parent.children[index] = wrapper;
    }
  };
}
