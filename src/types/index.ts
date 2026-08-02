/**
 * Core domain types shared across the entire application.
 */

/* ---------------------------------- Fonts --------------------------------- */

export type FontId =
  | "inter"
  | "geist"
  | "ibm-plex"
  | "source-serif"
  | "merriweather"
  | "roboto-mono";

export interface FontDefinition {
  id: FontId;
  label: string;
  /** CSS font-family stack used in rendered documents. */
  family: string;
  /** Fontsource package name, used to serve font files. */
  package: string;
  /** File name prefix inside the fontsource package `files/` directory. */
  filePrefix: string;
  category: "sans" | "serif" | "mono";
}

/* ------------------------------- Typography ------------------------------- */

export interface TypographySettings {
  bodyFont: FontId;
  headingFont: FontId;
  codeFont: FontId;
  /** Base body font size in pt (PDF) / px-equivalent (preview). */
  fontSize: number;
  lineHeight: number;
  /** Space between paragraphs, in em. */
  paragraphSpacing: number;
  /** Letter spacing in em. */
  letterSpacing: number;
}

/* --------------------------------- Themes --------------------------------- */

export type ThemeId =
  | "minimal"
  | "modern"
  | "corporate"
  | "business"
  | "academic"
  | "research-paper"
  | "resume"
  | "invoice"
  | "report"
  | "book"
  | "ebook"
  | "technical-docs"
  | "api-docs"
  | "proposal"
  | "meeting-notes"
  | "newsletter"
  | "portfolio"
  | "whitepaper"
  | "magazine"
  | "elegant"
  | "dark"
  | "custom";

export interface ThemeTokens {
  /** Page & text colors */
  pageBackground: string;
  text: string;
  headingColor: string;
  mutedText: string;
  accent: string;
  accentSoft: string;
  linkColor: string;
  borderColor: string;
  /** Code blocks */
  codeBackground: string;
  codeText: string;
  codeBorder: string;
  inlineCodeBackground: string;
  inlineCodeText: string;
  /** Shiki theme names */
  shikiTheme: string;
  /** Tables */
  tableHeaderBackground: string;
  tableHeaderText: string;
  tableStripe: string;
  tableBorder: string;
  /** Blockquotes */
  blockquoteBackground: string;
  blockquoteBorder: string;
  blockquoteText: string;
}

export interface ThemeHeadingStyle {
  /** Multiplier of body font size. */
  scale: number;
  weight: number;
  letterSpacing?: string;
  textTransform?: "none" | "uppercase" | "capitalize";
  borderBottom?: boolean;
  color?: string;
  marginTop: number; // em
  marginBottom: number; // em
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  category: "professional" | "editorial" | "technical" | "creative" | "academic";
  defaultTypography: TypographySettings;
  tokens: ThemeTokens;
  headings: {
    h1: ThemeHeadingStyle;
    h2: ThemeHeadingStyle;
    h3: ThemeHeadingStyle;
    h4: ThemeHeadingStyle;
  };
  /** Whether the theme renders in dark colors. */
  isDark: boolean;
  /** Whether H1s force a page break in PDF by default. */
  pageBreakBeforeH1: boolean;
  /** Cover page styling variant. */
  coverStyle: "none" | "minimal" | "banded" | "centered" | "editorial" | "gradient";
  /** Extra raw CSS appended after the generated stylesheet. */
  extraCss?: string;
}

/* ------------------------------ Export options ---------------------------- */

export type PaperSize = "a4" | "letter" | "legal";
export type PageOrientation = "portrait" | "landscape";
export type PdfQuality = "print" | "screen";
export type MarginPreset = "normal" | "narrow" | "wide" | "custom";

export interface PageMargins {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface DocumentMetadataSettings {
  title: string;
  author: string;
  subject: string;
  keywords: string;
}

export interface ExportSettings {
  paperSize: PaperSize;
  orientation: PageOrientation;
  marginPreset: MarginPreset;
  /** Margins in millimeters (used when marginPreset === "custom"). */
  margins: PageMargins;
  /** Render scale 0.5 - 1.5 */
  scale: number;
  quality: PdfQuality;
  headerEnabled: boolean;
  headerText: string;
  footerEnabled: boolean;
  footerText: string;
  pageNumbers: boolean;
  watermarkEnabled: boolean;
  watermarkText: string;
  metadata: DocumentMetadataSettings;
  includeCoverPage: boolean;
  includeToc: boolean;
  includeBookmarks: boolean;
  pageBreakBeforeH1: boolean;
  /** Optional password protection (AES encryption). */
  passwordEnabled: boolean;
  password: string;
}

/* -------------------------------- Documents ------------------------------- */

export interface DocumentRecord {
  id: string;
  title: string;
  content: string;
  themeId: ThemeId;
  typography: TypographySettings;
  exportSettings: ExportSettings;
  /** Custom CSS appended to the rendered document. */
  customCss: string;
  createdAt: number;
  updatedAt: number;
  pinned: boolean;
}

/** Lightweight listing shape (content omitted) for dashboards & lists. */
export type DocumentSummary = Omit<DocumentRecord, "content"> & {
  wordCount: number;
  excerpt: string;
};

export interface SnapshotRecord {
  id: string;
  documentId: string;
  content: string;
  title: string;
  createdAt: number;
  label: string;
  automatic: boolean;
}

export interface ImageRecord {
  id: string;
  name: string;
  mimeType: string;
  /** Base64 data URL (already optimized/compressed). */
  dataUrl: string;
  width: number;
  height: number;
  size: number;
  createdAt: number;
}

export interface ExportRecord {
  id: string;
  documentId: string;
  documentTitle: string;
  format: ExportFormat;
  fileName: string;
  createdAt: number;
  /** Size of the produced file in bytes, if known. */
  fileSize?: number;
}

export type ExportFormat = "pdf" | "html" | "markdown" | "print";

/* ------------------------------ Export queue ------------------------------ */

export type ExportJobStatus = "queued" | "rendering" | "generating" | "done" | "error";

export interface ExportJob {
  id: string;
  documentId: string;
  documentTitle: string;
  format: ExportFormat;
  status: ExportJobStatus;
  progress: number;
  error?: string;
  createdAt: number;
}

/* ------------------------------- Statistics ------------------------------- */

export interface DocumentStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  paragraphs: number;
  readingTimeMinutes: number;
  estimatedPages: number;
  headings: number;
  codeBlocks: number;
  images: number;
  links: number;
  tables: number;
}

/* --------------------------------- Outline -------------------------------- */

export interface OutlineItem {
  id: string;
  text: string;
  level: number;
  /** 1-based source line in the markdown document. */
  line: number;
}

/* -------------------------------- Rendering ------------------------------- */

export type RenderMode = "preview" | "pdf";

export interface RenderOptions {
  themeId: ThemeId;
  typography: TypographySettings;
  mode: RenderMode;
  title: string;
  customCss?: string;
  exportSettings?: ExportSettings;
  /** Map of image id -> data URL for resolving img://<id> references. */
  imageMap?: Record<string, string>;
  /** Base URL for asset routes (required for the PDF renderer). */
  baseUrl?: string;
  /** Force light or dark UI chrome for preview (code themes etc). */
  colorScheme?: "light" | "dark";
}

export interface RenderResult {
  html: string;
  outline: OutlineItem[];
}

/* --------------------------------- Brand kit ------------------------------ */

export interface BrandKit {
  companyName: string;
  logoDataUrl: string | null;
  primaryColor: string;
  showLogoOnCover: boolean;
}

/* --------------------------------- Templates ------------------------------ */

export interface StarterTemplate {
  id: string;
  name: string;
  description: string;
  themeId: ThemeId;
  content: string;
  icon: string;
}

/* ----------------------------- PDF API contract --------------------------- */

export interface PdfExportRequestBody {
  markdown: string;
  title: string;
  themeId: ThemeId;
  typography: TypographySettings;
  exportSettings: ExportSettings;
  customCss?: string;
  imageMap?: Record<string, string>;
}
