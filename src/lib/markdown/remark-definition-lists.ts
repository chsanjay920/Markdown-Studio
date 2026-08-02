import type { Root, Paragraph, RootContent } from "mdast";
import { toString as mdastToString } from "mdast-util-to-string";

/**
 * Supports simple definition lists:
 *
 * ```
 * Term
 * : Definition one
 * : Definition two
 * ```
 *
 * A paragraph is treated as a definition list when at least one of its soft
 * lines starts with `: `.
 */
export default function remarkDefinitionLists() {
  return (tree: Root): void => {
    tree.children = tree.children.map((node): RootContent => {
      if (node.type !== "paragraph") return node;
      const text = mdastToString(node);
      const lines = text.split("\n");
      if (lines.length < 2) return node;
      if (!lines.some((line) => line.startsWith(": "))) return node;
      if (lines[0].startsWith(": ")) return node;

      const children: Paragraph[] = lines.map((line) => {
        const isDefinition = line.startsWith(": ");
        return {
          type: "paragraph",
          data: { hName: isDefinition ? "dd" : "dt" },
          children: [{ type: "text", value: isDefinition ? line.slice(2) : line }],
        };
      });

      const dl: Paragraph = {
        type: "paragraph",
        data: { hName: "dl" },
        children: [],
        position: node.position,
      };
      (dl as unknown as { children: Paragraph[] }).children = children;
      return dl;
    });
  };
}
