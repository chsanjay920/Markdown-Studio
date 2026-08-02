import type { Root, Element } from "hast";
import { visit } from "unist-util-visit";
import { toString as hastToString } from "hast-util-to-string";
import type { VFile } from "vfile";
import type { OutlineItem } from "@/types";

const BLOCK_TAGS = new Set([
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "table",
  "blockquote",
  "pre",
  "figure",
  "aside",
  "dl",
  "hr",
  "div",
  "nav",
]);

const HEADING_LEVELS: Record<string, number> = { h1: 1, h2: 2, h3: 3, h4: 4, h5: 5, h6: 6 };

/**
 * Adds `data-line` source-position attributes (used for editor <-> preview
 * scroll sync) and collects the document outline into `file.data.outline`.
 */
export default function rehypeLinesOutline() {
  return (tree: Root, file: VFile): void => {
    const outline: OutlineItem[] = [];

    visit(tree, "element", (node: Element) => {
      const line = node.position?.start.line;
      if (line !== undefined && BLOCK_TAGS.has(node.tagName)) {
        node.properties["data-line"] = line;
      }

      const level = HEADING_LEVELS[node.tagName];
      if (level !== undefined && level <= 4) {
        outline.push({
          id: String(node.properties.id ?? ""),
          text: hastToString(node),
          level,
          line: line ?? 0,
        });
      }
    });

    file.data.outline = outline;
  };
}
