import type { Root, Element, ElementContent } from "hast";
import { visit, SKIP } from "unist-util-visit";

export interface RehypeImagesOptions {
  /** Map of image id -> data URL for `img://<id>` references. */
  imageMap?: Record<string, string>;
}

interface ImageDisplayOptions {
  alt: string;
  width?: string;
  align?: "left" | "center" | "right";
}

/**
 * Parses pipe options embedded in alt text:
 * `![Diagram|w=420|align=center](img://abc)`
 */
function parseAltOptions(rawAlt: string): ImageDisplayOptions {
  const parts = rawAlt.split("|").map((p) => p.trim());
  const result: ImageDisplayOptions = { alt: parts[0] ?? "" };
  for (const part of parts.slice(1)) {
    const [key, value] = part.split("=").map((s) => s.trim());
    if ((key === "w" || key === "width") && value) {
      result.width = /^\d+$/.test(value) ? `${value}px` : value;
    } else if (key === "align" && (value === "left" || value === "center" || value === "right")) {
      result.align = value;
    } else if (part === "left" || part === "center" || part === "right") {
      result.align = part;
    }
  }
  return result;
}

/**
 * Resolves stored-image references, applies sizing/alignment options and
 * wraps captioned images in <figure> with <figcaption>.
 */
export default function rehypeImages(options: RehypeImagesOptions = {}) {
  const imageMap = options.imageMap ?? {};

  return (tree: Root): void => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName !== "img" || index === undefined || !parent) return;

      const src = String(node.properties.src ?? "");
      const title = typeof node.properties.title === "string" ? node.properties.title : "";
      const { alt, width, align } = parseAltOptions(String(node.properties.alt ?? ""));

      if (src.startsWith("img://")) {
        const id = src.slice("img://".length);
        const resolved = imageMap[id];
        if (resolved) {
          node.properties.src = resolved;
        } else {
          const placeholder: Element = {
            type: "element",
            tagName: "div",
            properties: { className: ["image-missing"] },
            children: [{ type: "text", value: `Missing image: ${alt || id}` }],
          };
          parent.children[index] = placeholder;
          return SKIP;
        }
      }

      node.properties.alt = alt;
      delete node.properties.title;
      const styles: string[] = [];
      if (width) styles.push(`width:${width}`);
      if (styles.length > 0) node.properties.style = styles.join(";");

      const figureChildren: ElementContent[] = [node];
      if (title) {
        figureChildren.push({
          type: "element",
          tagName: "figcaption",
          properties: {},
          children: [{ type: "text", value: title }],
        });
      }

      const figure: Element = {
        type: "element",
        tagName: "figure",
        properties: {
          className: ["doc-image", align ? `align-${align}` : "align-center"],
        },
        children: figureChildren,
        position: node.position,
      };

      parent.children[index] = figure;
      return SKIP;
    });
  };
}
