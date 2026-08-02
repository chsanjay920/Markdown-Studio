import { unified, type Processor } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkDirective from "remark-directive";
import remarkEmoji from "remark-emoji";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkInlineMarks from "./remark-inline-marks";
import remarkAdmonitions from "./remark-admonitions";
import remarkDefinitionLists from "./remark-definition-lists";
import rehypeImages from "./rehype-images";
import rehypeCode from "./rehype-code";
import rehypeLinesOutline from "./rehype-lines-outline";
import type { OutlineItem } from "@/types";

export interface MarkdownRenderOptions {
  imageMap?: Record<string, string>;
  shikiTheme?: string;
}

export interface MarkdownRenderResult {
  html: string;
  outline: OutlineItem[];
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll(`"`, "&quot;");
}

function createProcessor(options: MarkdownRenderOptions): Processor {
  return unified()
    .use(remarkParse)
    .use(remarkGfm, { singleTilde: false })
    .use(remarkMath)
    .use(remarkDirective)
    .use(remarkAdmonitions)
    .use(remarkDefinitionLists)
    .use(remarkInlineMarks)
    .use(remarkEmoji)
    .use(remarkRehype, { allowDangerousHtml: true, footnoteLabel: "Footnotes" })
    .use(rehypeRaw)
    .use(rehypeKatex, { output: "html", strict: false })
    .use(rehypeSlug)
    .use(rehypeImages, { imageMap: options.imageMap })
    .use(rehypeCode, { shikiTheme: options.shikiTheme ?? "github-light" })
    .use(rehypeLinesOutline)
    .use(rehypeStringify, { allowDangerousHtml: true }) as unknown as Processor;
}

/**
 * Converts markdown into the inner-document HTML fragment plus outline.
 * Never throws: rendering failures produce a readable error block so the
 * preview and export flows always stay alive.
 */
export async function renderMarkdown(
  markdown: string,
  options: MarkdownRenderOptions = {},
): Promise<MarkdownRenderResult> {
  try {
    const processor = createProcessor(options);
    const file = await processor.process(markdown);
    return {
      html: String(file.value),
      outline: (file.data.outline as OutlineItem[] | undefined) ?? [],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown rendering error";
    return {
      html: `<div class="render-error"><strong>Rendering failed.</strong><p>${escapeHtml(
        message,
      )}</p><p>Fix the markdown above and the preview will recover automatically.</p></div>`,
      outline: [],
    };
  }
}
