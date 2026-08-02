import type { Root, PhrasingContent } from "mdast";
import { findAndReplace, type ReplaceFunction } from "mdast-util-find-and-replace";

/**
 * Adds inline formatting extensions on top of GFM:
 *
 * - `==text==`  -> <mark>   (highlight)
 * - `++text++`  -> <u>      (underline)
 * - `^text^`    -> <sup>    (superscript)
 * - `~text~`    -> <sub>    (subscript; GFM single-tilde strikethrough is disabled)
 */
export default function remarkInlineMarks() {
  return (tree: Root): void => {
    const make =
      (hName: "mark" | "u" | "sup" | "sub"): ReplaceFunction =>
      (_match: string, inner: string): PhrasingContent => ({
        type: "text",
        value: inner,
        data: {
          hName,
          hChildren: [{ type: "text", value: inner }],
        },
      });

    findAndReplace(tree, [
      [/==([^=\n]+)==/g, make("mark")],
      [/\+\+([^+\n]+)\+\+/g, make("u")],
      [/\^([^^\s][^^\n]*?)\^/g, make("sup")],
      [/(?<![~\w])~([^~\s][^~\n]*?)~(?!~)/g, make("sub")],
    ]);
  };
}
