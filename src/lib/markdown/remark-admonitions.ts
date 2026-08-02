import type { Root, Paragraph, BlockContent, DefinitionContent } from "mdast";
import type { ContainerDirective, LeafDirective, TextDirective } from "mdast-util-directive";
import { visit } from "unist-util-visit";

const ADMONITION_TYPES = new Set([
  "note",
  "tip",
  "info",
  "warning",
  "caution",
  "danger",
  "important",
  "success",
  "quote",
  "example",
]);

const ICONS: Record<string, string> = {
  note: "&#9998;",
  tip: "&#128161;",
  info: "&#8505;",
  warning: "&#9888;",
  caution: "&#9888;",
  danger: "&#9762;",
  important: "&#10071;",
  success: "&#10003;",
  quote: "&#10078;",
  example: "&#9670;",
};

function isDirectiveLabel(node: BlockContent | DefinitionContent): node is Paragraph {
  return (
    node.type === "paragraph" &&
    Boolean((node.data as { directiveLabel?: boolean } | undefined)?.directiveLabel)
  );
}

/**
 * Turns `:::note[Optional title]` container directives into styled
 * admonition/callout blocks, and the `::toc` leaf directive into a
 * placeholder that the renderer replaces with a generated table of contents.
 */
export default function remarkAdmonitions() {
  return (tree: Root): void => {
    visit(tree, (node) => {
      if (node.type === "containerDirective") {
        const directive = node as ContainerDirective;
        const kind = ADMONITION_TYPES.has(directive.name) ? directive.name : "note";

        let title = kind.charAt(0).toUpperCase() + kind.slice(1);
        const first = directive.children[0];
        if (first && isDirectiveLabel(first)) {
          const label = first.children
            .map((c) => ("value" in c ? String(c.value) : ""))
            .join("")
            .trim();
          if (label) title = label;
          directive.children.shift();
        }

        directive.data = {
          ...directive.data,
          hName: "aside",
          hProperties: {
            className: ["admonition", `admonition-${kind}`],
            "data-admonition": kind,
          },
        };

        const titleNode: Paragraph = {
          type: "paragraph",
          data: {
            hName: "div",
            hProperties: { className: ["admonition-title"] },
            hChildren: [
              {
                type: "element",
                tagName: "span",
                properties: { className: ["admonition-icon"] },
                children: [{ type: "raw", value: ICONS[kind] ?? ICONS.note }],
              },
              { type: "text", value: title },
            ],
          },
          children: [],
        };
        directive.children.unshift(titleNode);
        return;
      }

      if (node.type === "leafDirective") {
        const directive = node as LeafDirective;
        if (directive.name === "toc") {
          directive.data = {
            ...directive.data,
            hName: "nav",
            hProperties: { className: ["doc-toc-placeholder"] },
          };
          directive.children = [];
        } else if (directive.name === "pagebreak") {
          directive.data = {
            ...directive.data,
            hName: "div",
            hProperties: { className: ["page-break"] },
          };
          directive.children = [];
        }
        return;
      }

      if (node.type === "textDirective") {
        // Render unknown text directives back as plain text so `:something`
        // typed casually never disappears from the output.
        const directive = node as TextDirective;
        directive.data = {
          ...directive.data,
          hName: "span",
        };
      }
    });
  };
}
