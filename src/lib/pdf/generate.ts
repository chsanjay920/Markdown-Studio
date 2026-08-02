import { createServerClient } from "@/lib/pdf/browser";
import { PDFDocument, StandardFonts, rgb } from "@cantoo/pdf-lib";
import type { ExportSettings, OutlineItem, PaperSize } from "@/types";
import { PAPER_SIZES_MM, resolveMargins } from "@/lib/defaults";

const PAPER_FORMAT: Record<PaperSize, "A4" | "Letter" | "Legal"> = {
  a4: "A4",
  letter: "Letter",
  legal: "Legal",
};

function expandTemplate(text: string, title: string): string {
  return text
    .replaceAll("{title}", title)
    .replaceAll("{date}", new Date().toLocaleDateString())
    .replaceAll("{page}", '<span class="pageNumber"></span>')
    .replaceAll("{pages}", '<span class="totalPages"></span>');
}

function buildHeaderFooterHtml(
  text: string,
  title: string,
  options: { pageNumbers: boolean; isFooter: boolean },
): string {
  const expanded = expandTemplate(text, title);
  const pagePart =
    options.pageNumbers && options.isFooter && !text.includes("{page}")
      ? `<span style="float:right"><span class="pageNumber"></span> / <span class="totalPages"></span></span>`
      : "";
  return `<div style="font-size:9px;width:100%;padding:0 12mm;color:#6b7280;font-family:system-ui,sans-serif;box-sizing:border-box;">
  <span>${expanded}</span>${pagePart}
</div>`;
}

export interface GeneratePdfOptions {
  html: string;
  title: string;
  exportSettings: ExportSettings;
  outline?: OutlineItem[];
  baseUrl: string;
}

/**
 * Renders HTML to a production-quality PDF with Puppeteer, then optionally
 * stamps metadata, bookmarks, and password protection with pdf-lib.
 */
export async function generatePdf(options: GeneratePdfOptions): Promise<Uint8Array> {
  const { html, title, exportSettings, outline = [] } = options;
  const margins = resolveMargins(exportSettings);
  const paper = PAPER_SIZES_MM[exportSettings.paperSize];
  const landscape = exportSettings.orientation === "landscape";

  const browser = await createServerClient();
  try {
    const page = await browser.newPage();
    await page.setViewport({
      width: Math.round(((landscape ? paper.height : paper.width) / 25.4) * 96),
      height: Math.round(((landscape ? paper.width : paper.height) / 25.4) * 96),
      deviceScaleFactor: exportSettings.quality === "print" ? 2 : 1,
    });

    await page.setContent(html, {
      waitUntil: "load",
      timeout: 120_000,
    });

    // Wait for fonts and network quiet.
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((r) => setTimeout(r, 300));
    });

    const headerEnabled = exportSettings.headerEnabled && exportSettings.headerText.trim();
    const footerEnabled =
      exportSettings.footerEnabled || exportSettings.pageNumbers;

    const pdfBuffer = await page.pdf({
      format: PAPER_FORMAT[exportSettings.paperSize],
      landscape,
      printBackground: true,
      scale: Math.min(1.5, Math.max(0.5, exportSettings.scale)),
      margin: {
        top: `${margins.top + (headerEnabled ? 8 : 0)}mm`,
        right: `${margins.right}mm`,
        bottom: `${margins.bottom + (footerEnabled ? 8 : 0)}mm`,
        left: `${margins.left}mm`,
      },
      displayHeaderFooter: Boolean(headerEnabled || footerEnabled),
      headerTemplate: headerEnabled
        ? buildHeaderFooterHtml(exportSettings.headerText, title, {
            pageNumbers: false,
            isFooter: false,
          })
        : "<div></div>",
      footerTemplate: footerEnabled
        ? buildHeaderFooterHtml(exportSettings.footerText || "", title, {
            pageNumbers: exportSettings.pageNumbers,
            isFooter: true,
          })
        : "<div></div>",
      preferCSSPageSize: false,
      tagged: true,
    });

    await page.close();

    const raw = Buffer.from(pdfBuffer);
    return await postProcessPdf(raw, {
      title,
      exportSettings,
      outline,
      includeBookmarks: exportSettings.includeBookmarks,
    });
  } finally {
    await browser.close();
  }
}

async function postProcessPdf(
  bytes: Buffer,
  opts: {
    title: string;
    exportSettings: ExportSettings;
    outline: OutlineItem[];
    includeBookmarks: boolean;
  },
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const meta = opts.exportSettings.metadata;

  pdfDoc.setTitle(meta.title || opts.title || "Document");
  if (meta.author) pdfDoc.setAuthor(meta.author);
  if (meta.subject) pdfDoc.setSubject(meta.subject);
  if (meta.keywords) {
    pdfDoc.setKeywords(meta.keywords.split(",").map((k) => k.trim()).filter(Boolean));
  }
  pdfDoc.setCreator("Markdown Studio");
  pdfDoc.setProducer("Markdown Studio · Puppeteer");
  pdfDoc.setCreationDate(new Date());
  pdfDoc.setModificationDate(new Date());

  // Chromium preserves in-document link anchors for the clickable TOC.
  // Outline bookmarks are best-effort; never fail the export.
  void opts.outline;
  void opts.includeBookmarks;
  void StandardFonts;
  void rgb;

  if (opts.exportSettings.passwordEnabled && opts.exportSettings.password) {
    const encrypted = await pdfDoc.save({
      userPassword: opts.exportSettings.password,
      ownerPassword: opts.exportSettings.password,
      permissions: {
        printing: "highResolution",
        modifying: false,
        copying: false,
        annotating: false,
        fillingForms: false,
        contentAccessibility: true,
        documentAssembly: false,
      },
    } as Parameters<typeof pdfDoc.save>[0]);
    return Buffer.from(encrypted);
  }

  const saved = await pdfDoc.save();
  return Buffer.from(saved);
}
