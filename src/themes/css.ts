import type {
  ExportSettings,
  RenderMode,
  ThemeDefinition,
  ThemeHeadingStyle,
  TypographySettings,
} from "@/types";
import { FONTS, buildFontFaceCss } from "@/lib/fonts";
import { PAPER_SIZES_MM, resolveMargins } from "@/lib/defaults";

export interface BuildCssOptions {
  theme: ThemeDefinition;
  typography: TypographySettings;
  mode: RenderMode;
  exportSettings?: ExportSettings;
  baseUrl?: string;
}

function headingCss(selector: string, style: ThemeHeadingStyle, headingFamily: string): string {
  return `${selector} {
  font-family: ${headingFamily};
  font-size: ${style.scale}em;
  font-weight: ${style.weight};
  margin: ${style.marginTop}em 0 ${style.marginBottom}em;
  line-height: 1.25;
  ${style.letterSpacing ? `letter-spacing: ${style.letterSpacing};` : ""}
  ${style.textTransform && style.textTransform !== "none" ? `text-transform: ${style.textTransform};` : ""}
  ${style.color ? `color: ${style.color};` : ""}
  ${style.borderBottom ? `border-bottom: 1px solid var(--doc-border); padding-bottom: 0.3em;` : ""}
}`;
}

const ADMONITION_COLORS: Record<string, { border: string; bg: string }> = {
  note: { border: "#3b82f6", bg: "rgba(59,130,246,0.07)" },
  info: { border: "#0ea5e9", bg: "rgba(14,165,233,0.07)" },
  tip: { border: "#10b981", bg: "rgba(16,185,129,0.07)" },
  success: { border: "#22c55e", bg: "rgba(34,197,94,0.07)" },
  warning: { border: "#f59e0b", bg: "rgba(245,158,11,0.08)" },
  caution: { border: "#f97316", bg: "rgba(249,115,22,0.08)" },
  danger: { border: "#ef4444", bg: "rgba(239,68,68,0.07)" },
  important: { border: "#8b5cf6", bg: "rgba(139,92,246,0.07)" },
  quote: { border: "#94a3b8", bg: "rgba(148,163,184,0.08)" },
  example: { border: "#a855f7", bg: "rgba(168,85,247,0.07)" },
};

/**
 * Builds the complete stylesheet for a rendered document. The exact same CSS
 * is used by the live preview and the PDF renderer, which is what guarantees
 * the "what you see is what you get" promise.
 */
export function buildDocumentCss(options: BuildCssOptions): string {
  const { theme, typography, mode, exportSettings, baseUrl = "" } = options;
  const t = theme.tokens;
  const bodyFamily = FONTS[typography.bodyFont].family;
  const headingFamily = FONTS[typography.headingFont].family;
  const codeFamily = FONTS[typography.codeFont].family;

  const paper = exportSettings ? PAPER_SIZES_MM[exportSettings.paperSize] : PAPER_SIZES_MM.a4;
  const landscape = exportSettings?.orientation === "landscape";
  const pageWidthMm = landscape ? paper.height : paper.width;
  const margins = exportSettings
    ? resolveMargins(exportSettings)
    : { top: 22, right: 20, bottom: 22, left: 20 };

  const fontCss = buildFontFaceCss(
    [typography.bodyFont, typography.headingFont, typography.codeFont],
    baseUrl,
  );

  const admonitionCss = Object.entries(ADMONITION_COLORS)
    .map(
      ([kind, colors]) => `.admonition-${kind} { border-left-color: ${colors.border}; background: ${colors.bg}; }
.admonition-${kind} .admonition-title { color: ${colors.border}; }`,
    )
    .join("\n");

  const previewLayout =
    mode === "preview"
      ? `
body {
  background: ${theme.isDark ? "#05070c" : "#eceef2"};
  padding: 24px 0 80px;
}
.doc-sheet {
  width: ${pageWidthMm}mm;
  max-width: calc(100vw - 32px);
  margin: 0 auto;
  background: var(--doc-bg);
  box-shadow: 0 1px 2px rgba(15, 18, 34, 0.08), 0 12px 40px rgba(15, 18, 34, 0.14);
  border-radius: 3px;
  padding: ${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm;
  min-height: 60vh;
}
.doc table thead th { position: sticky; top: 0; z-index: 2; }
`
      : `
body { background: var(--doc-bg); }
.doc-sheet { padding: 0; }
`;

  const pdfRules =
    mode === "pdf"
      ? `
.code-copy { display: none !important; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
`
      : "";

  const watermark =
    exportSettings?.watermarkEnabled && exportSettings.watermarkText
      ? `
.doc-watermark {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 9999;
}
.doc-watermark span {
  font-size: 68pt;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: ${theme.isDark ? "rgba(255,255,255,0.06)" : "rgba(15,18,34,0.07)"};
  transform: rotate(-32deg);
  white-space: nowrap;
  text-transform: uppercase;
}`
      : `.doc-watermark { display: none; }`;

  const h1PageBreak =
    exportSettings?.pageBreakBeforeH1 ?? theme.pageBreakBeforeH1
      ? `.doc > h1:not(:first-child) { break-before: page; }`
      : "";

  return `
${fontCss}

:root {
  --doc-bg: ${t.pageBackground};
  --doc-text: ${t.text};
  --doc-heading: ${t.headingColor};
  --doc-muted: ${t.mutedText};
  --doc-accent: ${t.accent};
  --doc-accent-soft: ${t.accentSoft};
  --doc-link: ${t.linkColor};
  --doc-border: ${t.borderColor};
}

*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  color: var(--doc-text);
  font-family: ${bodyFamily};
  font-size: ${typography.fontSize}pt;
  line-height: ${typography.lineHeight};
  letter-spacing: ${typography.letterSpacing}em;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
}

${previewLayout}
${pdfRules}

/* ------------------------------- Content ------------------------------- */
.doc { color: var(--doc-text); }
.doc > *:first-child { margin-top: 0; }

.doc p {
  margin: 0 0 ${typography.paragraphSpacing}em;
  orphans: 3;
  widows: 3;
  overflow-wrap: break-word;
}

.doc h1, .doc h2, .doc h3, .doc h4, .doc h5, .doc h6 {
  color: var(--doc-heading);
  break-after: avoid-page;
  break-inside: avoid;
  overflow-wrap: break-word;
}
${headingCss(".doc h1", theme.headings.h1, headingFamily)}
${headingCss(".doc h2", theme.headings.h2, headingFamily)}
${headingCss(".doc h3", theme.headings.h3, headingFamily)}
${headingCss(".doc h4", theme.headings.h4, headingFamily)}
.doc h5, .doc h6 {
  font-family: ${headingFamily};
  font-size: 1em;
  font-weight: 600;
  margin: 1.1em 0 0.35em;
}
${h1PageBreak}

.doc a { color: var(--doc-link); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 2px; }
.doc strong { font-weight: 700; color: var(--doc-heading); }
.doc mark { background: ${theme.isDark ? "rgba(250,204,21,0.28)" : "#fef08a"}; color: ${theme.isDark ? "#fef9c3" : "#713f12"}; padding: 0.05em 0.25em; border-radius: 3px; }
.doc u { text-underline-offset: 2px; }
.doc sub, .doc sup { font-size: 0.72em; line-height: 0; }
.doc del { color: var(--doc-muted); }

/* Lists */
.doc ul, .doc ol { margin: 0 0 ${typography.paragraphSpacing}em; padding-left: 1.5em; }
.doc li { margin-bottom: 0.3em; overflow-wrap: break-word; }
.doc li > ul, .doc li > ol { margin: 0.3em 0 0; }
.doc ul.contains-task-list { list-style: none; padding-left: 0.4em; }
.doc .task-list-item { display: flex; align-items: baseline; gap: 0.55em; }
.doc .task-list-item input[type="checkbox"] {
  appearance: none;
  width: 0.95em; height: 0.95em;
  border: 1.5px solid var(--doc-muted);
  border-radius: 3.5px;
  position: relative;
  top: 0.12em;
  flex: none;
  margin: 0;
}
.doc .task-list-item input[type="checkbox"]:checked {
  background: var(--doc-accent);
  border-color: var(--doc-accent);
}
.doc .task-list-item input[type="checkbox"]:checked::after {
  content: "";
  position: absolute;
  left: 0.24em; top: 0.06em;
  width: 0.26em; height: 0.5em;
  border: solid #fff;
  border-width: 0 1.6px 1.6px 0;
  transform: rotate(45deg);
}

/* Definition lists */
.doc dl { margin: 0 0 ${typography.paragraphSpacing}em; }
.doc dt { font-weight: 700; color: var(--doc-heading); margin-top: 0.6em; }
.doc dd { margin: 0.15em 0 0.15em 1.4em; color: var(--doc-text); }

/* Blockquotes */
.doc blockquote {
  margin: 1.2em 0;
  padding: 0.7em 1.1em;
  border-left: 3px solid ${t.blockquoteBorder};
  background: ${t.blockquoteBackground};
  color: ${t.blockquoteText};
  border-radius: 0 6px 6px 0;
  break-inside: avoid;
}
.doc blockquote p:last-child { margin-bottom: 0; }

/* Horizontal rule */
.doc hr { border: none; border-top: 1px solid var(--doc-border); margin: 2em 0; }

/* Inline code */
.doc :not(pre) > code {
  font-family: ${codeFamily};
  font-size: 0.86em;
  background: ${t.inlineCodeBackground};
  color: ${t.inlineCodeText};
  padding: 0.12em 0.38em;
  border-radius: 4px;
  overflow-wrap: break-word;
}

/* Code blocks */
.doc .code-block {
  margin: 1.3em 0;
  border: 1px solid ${t.codeBorder};
  border-radius: 8px;
  overflow: hidden;
  background: ${t.codeBackground};
  break-inside: avoid;
}
.doc .code-block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.45em 0.9em;
  border-bottom: 1px solid ${t.codeBorder};
  background: ${theme.isDark ? "rgba(255,255,255,0.03)" : "rgba(15,18,34,0.025)"};
}
.doc .code-lang {
  font-family: ${codeFamily};
  font-size: 0.7em;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--doc-muted);
}
.doc .code-copy {
  font-family: ${bodyFamily};
  font-size: 0.7em;
  font-weight: 600;
  color: var(--doc-muted);
  background: transparent;
  border: 1px solid var(--doc-border);
  border-radius: 5px;
  padding: 0.25em 0.8em;
  cursor: pointer;
}
.doc .code-copy:hover { color: var(--doc-accent); border-color: var(--doc-accent); }
.doc .code-block pre {
  margin: 0;
  padding: 0.9em 0;
  background: transparent !important;
  font-family: ${codeFamily};
  font-size: 0.84em;
  line-height: 1.6;
  overflow-x: auto;
}
.doc .code-block pre code { display: block; counter-reset: codeline; min-width: 100%; }
.doc .code-block .line {
  display: block;
  padding: 0 1.1em 0 0;
  white-space: pre-wrap;
  word-break: break-word;
}
.doc .code-block .line::before {
  counter-increment: codeline;
  content: counter(codeline);
  display: inline-block;
  width: 2.4em;
  margin-right: 1.1em;
  text-align: right;
  color: ${theme.isDark ? "rgba(255,255,255,0.22)" : "rgba(15,18,34,0.28)"};
  user-select: none;
}
.doc .code-block .line.highlighted {
  background: ${theme.isDark ? "rgba(129,140,248,0.12)" : "rgba(79,70,229,0.07)"};
  box-shadow: inset 2.5px 0 0 var(--doc-accent);
}
.doc pre.shiki-fallback { color: ${t.codeText}; }

/* Tables */
.doc table {
  width: 100%;
  border-collapse: collapse;
  margin: 1.3em 0;
  font-size: 0.92em;
}
.doc thead { display: table-header-group; }
.doc th {
  background: ${t.tableHeaderBackground};
  color: ${t.tableHeaderText};
  font-weight: 650;
  text-align: left;
  padding: 0.55em 0.85em;
  border: 1px solid ${t.tableBorder};
}
.doc td {
  padding: 0.5em 0.85em;
  border: 1px solid ${t.tableBorder};
  vertical-align: top;
  overflow-wrap: break-word;
  word-break: break-word;
}
.doc tbody tr:nth-child(even) { background: ${t.tableStripe}; }
.doc tr { break-inside: avoid; }

/* Images */
.doc figure.doc-image { margin: 1.6em 0; break-inside: avoid; }
.doc figure.doc-image.align-center { text-align: center; }
.doc figure.doc-image.align-left { text-align: left; }
.doc figure.doc-image.align-right { text-align: right; }
.doc img { max-width: 100%; height: auto; border-radius: 6px; }
.doc figcaption {
  font-size: 0.82em;
  color: var(--doc-muted);
  margin-top: 0.6em;
  text-align: center;
}
.image-missing {
  border: 1.5px dashed var(--doc-border);
  border-radius: 8px;
  padding: 1.4em;
  text-align: center;
  color: var(--doc-muted);
  font-size: 0.85em;
  margin: 1.4em 0;
}

/* Admonitions */
.doc .admonition {
  margin: 1.3em 0;
  padding: 0.85em 1.1em;
  border-left: 3px solid var(--doc-accent);
  border-radius: 0 8px 8px 0;
  break-inside: avoid;
}
.doc .admonition-title {
  display: flex;
  align-items: center;
  gap: 0.5em;
  font-weight: 700;
  font-size: 0.9em;
  margin-bottom: 0.4em;
}
.doc .admonition p:last-child { margin-bottom: 0; }
${admonitionCss}

/* Footnotes */
.doc section[data-footnotes] {
  margin-top: 2.5em;
  padding-top: 1em;
  border-top: 1px solid var(--doc-border);
  font-size: 0.85em;
  color: var(--doc-muted);
}
.doc section[data-footnotes] h2 { font-size: 1em; margin-top: 0; }
.doc [data-footnote-ref] { text-decoration: none; font-weight: 600; }

/* Math */
.doc .katex-display { overflow-x: auto; overflow-y: hidden; padding: 0.2em 0; }
.doc .katex { font-size: 1.05em; }

/* Mermaid */
.doc .mermaid-diagram { margin: 1.5em 0; text-align: center; break-inside: avoid; }
.doc .mermaid-diagram svg { max-width: 100%; height: auto; }
.doc pre.mermaid { background: transparent; color: var(--doc-muted); font-size: 0.8em; }

/* Table of contents */
.doc-toc {
  margin: 0 0 2.2em;
  break-after: ${mode === "pdf" ? "page" : "auto"};
}
.doc-toc-title {
  font-family: ${headingFamily};
  font-size: 1.5em;
  font-weight: 700;
  color: var(--doc-heading);
  margin-bottom: 0.9em;
}
.doc-toc ol { list-style: none; margin: 0; padding: 0; }
.doc-toc li { margin: 0; }
.doc-toc a {
  display: flex;
  align-items: baseline;
  gap: 0.6em;
  text-decoration: none;
  color: var(--doc-text);
  padding: 0.28em 0;
  border-bottom: 1px dotted ${theme.isDark ? "rgba(255,255,255,0.14)" : "rgba(15,18,34,0.14)"};
}
.doc-toc a:hover { color: var(--doc-accent); }
.doc-toc .toc-level-1 > a { font-weight: 650; color: var(--doc-heading); }
.doc-toc .toc-level-2 > a { padding-left: 1.3em; }
.doc-toc .toc-level-3 > a { padding-left: 2.6em; font-size: 0.92em; color: var(--doc-muted); }

/* Cover page */
.cover-page {
  min-height: ${mode === "pdf" ? "85vh" : "500px"};
  display: flex;
  flex-direction: column;
  justify-content: center;
  break-after: page;
  position: relative;
}
.cover-page .cover-logo { max-height: 44pt; max-width: 180pt; width: auto; margin-bottom: 3em; border-radius: 0; }
.cover-page .cover-kicker {
  font-size: 0.85em;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--doc-accent);
  margin-bottom: 1.6em;
}
.cover-page .cover-title {
  font-family: ${headingFamily};
  font-size: 3.2em;
  font-weight: 800;
  line-height: 1.12;
  letter-spacing: -0.02em;
  color: var(--doc-heading);
  margin: 0 0 0.5em;
}
.cover-page .cover-subtitle { font-size: 1.1em; color: var(--doc-muted); max-width: 34em; }
.cover-page .cover-meta {
  margin-top: 4em;
  padding-top: 1.2em;
  border-top: 1px solid var(--doc-border);
  display: flex;
  gap: 3em;
  font-size: 0.85em;
  color: var(--doc-muted);
}
.cover-page .cover-meta strong { display: block; color: var(--doc-heading); font-size: 1.05em; margin-bottom: 0.2em; }

.cover-style-centered .cover-page { text-align: center; align-items: center; }
.cover-style-centered .cover-meta { justify-content: center; border-top: none; }
.cover-style-banded .cover-page::before {
  content: "";
  position: absolute;
  top: 0; left: -${margins.left}mm; right: -${margins.right}mm;
  height: 8pt;
  background: var(--doc-accent);
}
.cover-style-gradient .cover-page::before {
  content: "";
  position: absolute;
  top: -${margins.top}mm; left: -${margins.left}mm; right: -${margins.right}mm;
  height: 40%;
  background: linear-gradient(135deg, var(--doc-accent-soft), transparent 70%);
  z-index: -1;
}
.cover-style-editorial .cover-page .cover-title { font-size: 4em; text-transform: uppercase; letter-spacing: -0.01em; }
.cover-style-editorial .cover-page::after {
  content: "";
  display: block;
  height: 4pt;
  background: var(--doc-heading);
  margin-top: 2.5em;
}

/* Page breaks & watermark */
.page-break { break-before: page; height: 0; }
${watermark}

/* Errors */
.render-error {
  border: 1.5px solid #ef4444;
  background: rgba(239,68,68,0.06);
  border-radius: 8px;
  padding: 1.2em 1.4em;
  color: #b91c1c;
  margin: 1.2em 0;
}
.render-error p { margin: 0.4em 0 0; font-size: 0.9em; }

/* Print (browser Print / PDF parity) */
@media print {
  body { background: var(--doc-bg) !important; padding: 0; }
  .doc-sheet { box-shadow: none; border-radius: 0; width: auto; max-width: none; padding: 0; margin: 0; }
  .code-copy { display: none !important; }
  .doc table thead th { position: static; }
}
@page {
  size: ${exportSettings ? `${exportSettings.paperSize === "a4" ? "A4" : exportSettings.paperSize} ${exportSettings.orientation}` : "A4 portrait"};
}

${theme.extraCss ?? ""}
`;
}
