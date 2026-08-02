import { renderMarkdown } from "@/lib/markdown/pipeline";
import { getTheme, buildDocumentCss } from "@/themes";
import type { BrandKit, OutlineItem, RenderOptions, RenderResult } from "@/types";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll(`"`, "&quot;");
}

function buildTocHtml(outline: OutlineItem[]): string {
  if (outline.length === 0) return "";
  const items = outline
    .filter((item) => item.level <= 3 && item.id)
    .map(
      (item) =>
        `<li class="toc-level-${item.level}"><a href="#${escapeHtml(item.id)}">${escapeHtml(item.text)}</a></li>`,
    )
    .join("");
  if (!items) return "";
  return `<nav class="doc-toc" aria-label="Table of contents"><div class="doc-toc-title">Contents</div><ol>${items}</ol></nav>`;
}

function injectTocPlaceholders(html: string, tocHtml: string): string {
  if (!tocHtml) {
    return html.replace(
      /<nav class="doc-toc-placeholder"[^>]*><\/nav>/g,
      `<nav class="doc-toc" aria-label="Table of contents"><div class="doc-toc-title">Contents</div><p style="color:var(--doc-muted)">No headings found.</p></nav>`,
    );
  }
  return html.replace(/<nav class="doc-toc-placeholder"[^>]*><\/nav>/g, tocHtml);
}

function buildCoverHtml(
  title: string,
  themeCoverStyle: string,
  brandKit?: BrandKit | null,
  author?: string,
): string {
  if (themeCoverStyle === "none") return "";
  const logo =
    brandKit?.logoDataUrl && brandKit.showLogoOnCover
      ? `<img class="cover-logo" src="${brandKit.logoDataUrl}" alt="${escapeHtml(brandKit.companyName || "Logo")}" />`
      : "";
  const company = brandKit?.companyName
    ? `<div class="cover-kicker">${escapeHtml(brandKit.companyName)}</div>`
    : `<div class="cover-kicker">Document</div>`;
  const date = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return `<section class="cover-page">
  ${logo}
  ${company}
  <h1 class="cover-title">${escapeHtml(title || "Untitled document")}</h1>
  <div class="cover-meta">
    ${author ? `<div><strong>Author</strong>${escapeHtml(author)}</div>` : ""}
    <div><strong>Date</strong>${date}</div>
  </div>
</section>`;
}

const MERMAID_BOOTSTRAP = `
<script type="module">
  async function runMermaid() {
    const nodes = document.querySelectorAll("pre.mermaid");
    if (!nodes.length) return;
    try {
      const mermaid = (await import("https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs")).default;
      const isDark = document.documentElement.classList.contains("theme-dark");
      mermaid.initialize({ startOnLoad: false, theme: isDark ? "dark" : "default", securityLevel: "loose" });
      await mermaid.run({ nodes: Array.from(nodes) });
    } catch (err) {
      console.warn("Mermaid render failed", err);
    }
  }
  runMermaid();
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".code-copy");
    if (!btn) return;
    const code = btn.getAttribute("data-code") || "";
    navigator.clipboard?.writeText(code).then(() => {
      const prev = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(() => { btn.textContent = prev; }, 1200);
    });
  });
</script>
`;

/**
 * Single source of truth: markdown → full themed HTML document.
 * Used by both the live preview iframe and the Puppeteer PDF endpoint.
 */
export async function renderDocument(
  markdown: string,
  options: RenderOptions,
  brandKit?: BrandKit | null,
): Promise<RenderResult> {
  const theme = getTheme(options.themeId);
  const typography = options.typography;
  const settings = options.exportSettings;

  const { html: bodyHtml, outline } = await renderMarkdown(markdown, {
    imageMap: options.imageMap,
    shikiTheme: theme.tokens.shikiTheme,
  });

  const tocHtml = buildTocHtml(outline);
  const contentHtml = injectTocPlaceholders(bodyHtml, tocHtml);

  const includeCover = settings?.includeCoverPage && theme.coverStyle !== "none";
  const includeToc = settings?.includeToc;

  const coverHtml = includeCover
    ? buildCoverHtml(options.title, theme.coverStyle, brandKit, settings?.metadata.author)
    : "";

  const autoToc = includeToc && !contentHtml.includes('class="doc-toc"') ? tocHtml : "";

  const css = buildDocumentCss({
    theme,
    typography,
    mode: options.mode,
    exportSettings: settings,
    baseUrl: options.baseUrl ?? "",
  });

  const customCss = options.customCss?.trim()
    ? `\n/* Custom CSS */\n${options.customCss}`
    : "";

  const watermark =
    settings?.watermarkEnabled && settings.watermarkText
      ? `<div class="doc-watermark" aria-hidden="true"><span>${escapeHtml(settings.watermarkText)}</span></div>`
      : "";

  const katexCss =
    options.mode === "pdf"
      ? `<link rel="stylesheet" href="${options.baseUrl ?? ""}/api/assets/katex.css" />`
      : `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.css" />`;

  const html = `<!DOCTYPE html>
<html lang="en" class="${theme.isDark ? "theme-dark" : "theme-light"} cover-style-${theme.coverStyle}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(options.title || "Document")}</title>
${katexCss}
<style>
${css}
${customCss}
</style>
</head>
<body>
${watermark}
<div class="doc-sheet">
  ${coverHtml}
  ${autoToc}
  <article class="doc">
    ${contentHtml}
  </article>
</div>
${options.mode === "preview" ? MERMAID_BOOTSTRAP : ""}
</body>
</html>`;

  return { html, outline };
}

/** Returns only the themed body fragment (for HTML export without chrome). */
export async function renderDocumentBody(
  markdown: string,
  options: RenderOptions,
): Promise<RenderResult> {
  return renderDocument(markdown, options);
}
